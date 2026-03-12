from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    INSTAGRAM_ACCESS_TOKEN: str = "your_access_token_here"
    INSTAGRAM_USER_ID: str = "your_ig_user_id_here"
    INSTAGRAM_GRAPH_VERSION: str = "v19.0"
    GEMINI_API_KEY: str = "your_gemini_api_key_here"
    MODEL_PATH: str = "../model/models/cyberbullying_model"

    class Config:
        env_file = ".env"

settings = Settings()
