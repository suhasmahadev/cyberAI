import easyocr
import logging
import io
from PIL import Image
import numpy as np

logger = logging.getLogger(__name__)

class OCRProcessor:
    def __init__(self):
        # Initialize EasyOCR reader for English and Hindi (helps with Hinglish)
        logger.info("Initializing EasyOCR Model...")
        self.reader = easyocr.Reader(['en', 'hi'], gpu=False) # Use GPU if available, fallback to CPU
        logger.info("EasyOCR Initialized.")

    def extract_text(self, image_bytes: bytes) -> str:
        try:
            # 1. Open image from bytes
            img = Image.open(io.BytesIO(image_bytes))
            
            # 2. Convert to RGB if it's not (e.g., RGBA / PNG with transparency)
            if img.mode != 'RGB':
                img = img.convert('RGB')
                
            # 3. Convert PIL image to numpy array for EasyOCR
            img_np = np.array(img)
            
            # 4. Extract text
            results = self.reader.readtext(img_np, detail=0) # detail=0 returns just the string list
            
            extracted_text = " ".join(results)
            logger.info(f"Extracted OCR Text length: {len(extracted_text)}")
            return extracted_text.strip()
            
        except Exception as e:
            logger.error(f"Failed to extract text using OCR: {e}", exc_info=True)
            raise ValueError(f"Failed to process image: {str(e)}")

# Singleton instance
ocr_processor = OCRProcessor()

def process_image(image_bytes: bytes) -> str:
    """Wrapper function for external use."""
    return ocr_processor.extract_text(image_bytes)
