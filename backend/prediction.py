import torch
from transformers import DistilBertTokenizerFast, DistilBertForSequenceClassification
import os
from config import settings
import logging

logger = logging.getLogger(__name__)

# The defined 6 output classes
FINAL_CLASSES = [
    'normal',
    'insult',
    'sexual_harassment',
    'religious_hate',
    'threat',
    'abuse'
]

class CyberbullyingPredictor:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(CyberbullyingPredictor, cls).__new__(cls)
            cls._instance.model = None
            cls._instance.tokenizer = None
            cls._instance.load_model()
        return cls._instance
        
    def load_model(self):
        try:
            if os.path.exists(settings.MODEL_PATH):
                logger.info(f"Loading model from {settings.MODEL_PATH}")
                self.tokenizer = DistilBertTokenizerFast.from_pretrained(settings.MODEL_PATH)
                self.model = DistilBertForSequenceClassification.from_pretrained(settings.MODEL_PATH)
                self.model.eval()
            else:
                logger.error(f"Critical Error: Model path {settings.MODEL_PATH} not found. Please train the model first.")
        except Exception as e:
            logger.error(f"Error loading model: {e}")
            
    def predict(self, text: str):
        if self.model is None or self.tokenizer is None:
            raise RuntimeError("Model is not loaded. Please train the model using ml/train.py first.")
            
        inputs = self.tokenizer(
            text, 
            return_tensors="pt", 
            truncation=True, 
            padding=True, 
            max_length=128
        )
        
        with torch.no_grad():
            outputs = self.model(**inputs)
            
        # Get probabilities
        probs = torch.nn.functional.softmax(outputs.logits, dim=-1)
        confidence, predicted_class_id = torch.max(probs, dim=-1)
        
        predicted_class_id = predicted_class_id.item()
        confidence = confidence.item()
        
        return FINAL_CLASSES[predicted_class_id], confidence
