from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl
import uvicorn
import logging
from typing import List, Optional
from collections import defaultdict

from gemini_api import analyze_with_gemini
from instagram_scraper import fetch_instagram_comments
from preprocessing import preprocess_text
from prediction import CyberbullyingPredictor
from ocr import process_image

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s – %(message)s")
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# App Initialization
# ---------------------------------------------------------------------------
app = FastAPI(title="Instagram Cyberbullying Detection API", version="3.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Singleton predictor instance ensures model loads exactly once at startup
predictor = CyberbullyingPredictor()

# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class AnalyzeRequest(BaseModel):
    url: str

class InstagramSummary(BaseModel):
    normal: int
    insult: int
    threat: int
    sexual_harassment: int
    religious_hate: int
    abuse: int

class InstagramAnalyzeResponse(BaseModel):
    post_url: str
    total_comments: int
    abusive_comments: List[dict]
    summary: InstagramSummary

# Schema for the new Chatbot / Message Analyzer Endpoint
class MessageClassificationResult(BaseModel):
    label: str
    confidence: float

class AIAnalysisResult(BaseModel):
    bullying_detected: bool
    explanation: str
    recommended_response: str

class AnalyzeMessageResponse(BaseModel):
    input_text: str
    classification: MessageClassificationResult
    ai_analysis: AIAnalysisResult

# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@app.post("/analyze_message", response_model=AnalyzeMessageResponse)
async def analyze_message_endpoint(
    text: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None)
):
    """
    Analyzes a specific message or screenshot for cyberbullying.
    Supports Indian social media contexts via Gemini 2.5 Flash and OCR for screenshots.
    """
    if not text and not image:
        raise HTTPException(status_code=400, detail="Must provide either text or an image overlay.")

    final_text = ""

    # 1. OCR for Image Input
    if image:
        # Check size (security limit e.g. 10MB)
        file_bytes = await image.read()
        if len(file_bytes) > 20 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Image size exceeds the 20MB limit.")
        
        try:
            logger.info("Extracting text from uploaded screenshot...")
            extracted_text = process_image(file_bytes)
            final_text += extracted_text
        except Exception as e:
            logger.error(f"OCR failed: {e}")
            raise HTTPException(status_code=500, detail=f"Failed to process image: {str(e)}")

    # 2. Add text if provided
    if text:
        final_text = f"{final_text} {text}" if final_text else text
        
    final_text = final_text.strip()
    
    if not final_text:
        raise HTTPException(status_code=400, detail="No text could be extracted from the inputs.")

    # 3. Clean Text & DistilBERT ML Inference
    cleaned_input = preprocess_text(final_text)
    
    try:
        if cleaned_input:
            prediction, confidence = predictor.predict(cleaned_input)
        else:
            prediction, confidence = "normal", 1.0 # If only untrainable garbage was extracted
    except RuntimeError as e:
        logger.error(f"ML Prediction failed: {e}")
        raise HTTPException(status_code=503, detail="ML inference failed.")

    # 4. Gemini Chatbot Analysis
    try:
        gemini_result = analyze_with_gemini(final_text)
    except Exception as e:
        logger.error(f"Gemini API failed: {e}")
        # Graceful fallback if Gemini fails but ML succeeded
        gemini_result = {
            "bullying_detected": prediction != "normal",
            "explanation": "Gemini API analysis failed. Relying on local ML model.",
            "recommended_response": "We could not generate contextual advice at this time."
        }

    return AnalyzeMessageResponse(
        input_text=final_text,
        classification=MessageClassificationResult(
            label=prediction,
            confidence=round(confidence, 4)
        ),
        ai_analysis=AIAnalysisResult(**gemini_result)
    )



@app.post("/analyze-instagram", response_model=InstagramAnalyzeResponse)
async def analyze_instagram_endpoint(request: AnalyzeRequest):
    """
    1. Grabs Instagram URL.
    2. Uses Instaloader/Playwright to extract comments.
    3. Runs them through ML model.
    4. Summarizes findings.
    """
    url = request.url
    logger.info(f"Received request to analyze Instagram post: {url}")

    if not url.startswith("https://www.instagram.com/"):
        raise HTTPException(status_code=400, detail="Invalid Instagram URL format.")

    try:
        comments_text = await fetch_instagram_comments(url)
    except Exception as e:
        logger.error(f"Error fetching instagram comments: {e}", exc_info=True)
        raise HTTPException(status_code=502, detail=f"Failed to fetch comments: {str(e)}")

    if not comments_text:
         logger.info(f"No comments found or accessible for {url}.")
         return InstagramAnalyzeResponse(
             post_url=url,
             total_comments=0,
             abusive_comments=[],
             summary=InstagramSummary(
                 normal=0, insult=0, threat=0, sexual_harassment=0, religious_hate=0, abuse=0
             )
         )

    abusive_comments = []
    summary_counts = {
        "normal": 0,
        "insult": 0,
        "threat": 0,
        "sexual_harassment": 0,
        "religious_hate": 0,
        "abuse": 0
    }

    for text in comments_text:
        cleaned_text = preprocess_text(text)
        if not cleaned_text:
            continue

        try:
             prediction, confidence = predictor.predict(cleaned_text)
        except RuntimeError as e:
             raise HTTPException(status_code=503, detail="ML inference failed.")

        # Add to summary count
        summary_counts[prediction] += 1

        # If abusive, store details
        if prediction != "normal":
            abusive_comments.append({
                "text": text,
                "label": prediction,
                "confidence": round(confidence, 4)
            })

    total_extracted = len(comments_text)
    logger.info(f"Analysis summary for {url}: {summary_counts}")
    logger.info(f"Analysis complete for {url}. Total extracted: {total_extracted}")

    return InstagramAnalyzeResponse(
        post_url=url,
        total_comments=total_extracted,
        abusive_comments=abusive_comments,
        summary=InstagramSummary(**summary_counts)
    )

@app.get("/health")
async def health_check():
    model_loaded = predictor.model is not None and predictor.tokenizer is not None
    return {"status": "ok", "model_loaded": model_loaded}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
