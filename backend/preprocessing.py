import re
from cleantext import clean

def preprocess_text(text: str) -> str:
    if not isinstance(text, str):
        return ""
        
    # Remove URLs
    text = re.sub(r'http\S+|www\S+|https\S+', '', text, flags=re.MULTILINE)
    
    # Remove emojis using cleantext
    text = clean(text, no_emoji=True)
    
    # Lowercase text
    text = text.lower()
    
    # Remove punctuation & special characters but keep alphanumeric and spaces
    text = re.sub(r'[^\w\s]', '', text)
    
    # Normalize whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    
    return text
