import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "skillbridge-ai-super-secret-key-2026")
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "skillbridge-ai-jwt-key-987654321")
    
    # ==========================================================
    # Exclusive MySQL Database Configuration
    # ==========================================================
    MYSQL_USER = os.environ.get("DB_USER", "root")
    MYSQL_PASSWORD = os.environ.get("DB_PASSWORD", "")
    MYSQL_HOST = os.environ.get("DB_HOST", "127.0.0.1")
    MYSQL_PORT = os.environ.get("DB_PORT", "3306")
    MYSQL_DB = os.environ.get("DB_NAME", "skillbridge_db")
    
    # Explicit MySQL URI with PyMySQL driver
    DEFAULT_MYSQL_URL = f"mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DB}?charset=utf8mb4"
    SQLALCHEMY_DATABASE_URI = os.environ.get("DATABASE_URL", DEFAULT_MYSQL_URL)
    
    # Enforce MySQL protocol strictly
    if not SQLALCHEMY_DATABASE_URI.startswith("mysql"):
        raise ValueError(
            f"[SkillBridge AI] Configuration Error: Non-MySQL database URI '{SQLALCHEMY_DATABASE_URI}' is not allowed. "
            f"This application strictly requires MySQL."
        )

    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    UPLOAD_FOLDER = BASE_DIR / "uploads"
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024
    ALLOWED_EXTENSIONS = {"pdf", "txt", "docx"}

Config.UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)
