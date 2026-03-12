import google.generativeai as genai
import logging
import json
from config import settings

logger = logging.getLogger(__name__)

# Configure the Gemini API client
if settings.GEMINI_API_KEY and settings.GEMINI_API_KEY != "your_gemini_api_key_here":
    genai.configure(api_key=settings.GEMINI_API_KEY)
else:
    logger.warning("GEMINI_API_KEY is not set or still default. Chatbot feature will fail if called.")

def analyze_with_gemini(text: str) -> dict:
    """
    Analyzes social media text (Hinglish/Indian slang context) using Gemini 2.5 Flash.
    Returns a dictionary matching the expected 'ai_analysis' schema.
    """
    # Safety fallback if not configured
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "your_gemini_api_key_here":
        return {
            "bullying_detected": False,
            "explanation": "Gemini API key is not configured in the backend.",
            "recommended_response": "Please add a valid GEMINI_API_KEY to the .env file."
        }

    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        prompt = f"""
        You are an AI assistant specializing in detecting cyberbullying in Indian social media conversations. 
        Analyze the following message, explain its meaning, and respond in a supportive tone if harassment is detected.
        
        You must specifically understand:
        - Hinglish
        - Indian slang
        - Abusive Hindi-English mixed language (e.g. 'chutiya', 'madarchod', 'abe ja na loser', etc.)
        - Contextual harassment patterns and sarcasm
        
        Analyze this message: "{text}"
        
        Return exactly and only a valid JSON response with the following schema:
        {{
            "bullying_detected": boolean,
            "explanation": "Direct and clear explanation of what the user is saying, identifying any slang or abuse.",
            "recommended_response": "Supportive advice on how the victim should handle or respond to this message."
        }}
        """

        logger.info(f"Sending prompt to Gemini API for text length: {len(text)}")
        response = model.generate_content(prompt)
        
        # Parse the JSON response
        response_text = response.text.strip()
        
        # Cleanup markdown formatting if Gemini included it
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        if response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
            
        result = json.loads(response_text)
        
        return {
            "bullying_detected": result.get("bullying_detected", False),
            "explanation": result.get("explanation", "Could not analyze meaning."),
            "recommended_response": result.get("recommended_response", "Stay safe online.")
        }
        
    except json.JSONDecodeError as jde:
        logger.error(f"Failed to parse Gemini response as JSON: {response.text}", exc_info=True)
        return {
            "bullying_detected": False,
            "explanation": "Failed to parse AI response.",
            "recommended_response": "The AI provided an invalid response format."
        }
    except Exception as e:
        logger.error(f"Gemini API error: {e}", exc_info=True)
        return {
            "bullying_detected": False,
            "explanation": f"Failed to reach AI service: {str(e)}",
            "recommended_response": ""
        }
