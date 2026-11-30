import logging
import pymysql
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import text

logger = logging.getLogger(__name__)
db = SQLAlchemy()

def ensure_mysql_database_exists(app):
    """
    Connects to MySQL server at host/port and ensures 'skillbridge_db'
    database exists with utf8mb4 character set before SQLAlchemy attempts to connect.
    """
    user = app.config.get("MYSQL_USER", "root")
    password = app.config.get("MYSQL_PASSWORD", "")
    host = app.config.get("MYSQL_HOST", "127.0.0.1")
    port = int(app.config.get("MYSQL_PORT", 3306))
    db_name = app.config.get("MYSQL_DB", "skillbridge_db")

    try:
        conn = pymysql.connect(
            host=host,
            user=user,
            password=password,
            port=port,
            connect_timeout=5
        )
        with conn.cursor() as cursor:
            cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")
        conn.commit()
        conn.close()
        print(f"[SkillBridge DB] Verified MySQL database `{db_name}` on {host}:{port}")
    except Exception as e:
        print(f"[SkillBridge DB] Warning during pre-connect check: {e}")
        # Let SQLAlchemy attempt connection and raise full error if unreachable

def init_db(app):
    """
    Initializes Flask application with MySQL as the EXCLUSIVE database.
    SQLite is strictly disallowed per project architecture.
    """
    uri = app.config.get("SQLALCHEMY_DATABASE_URI", "")
    if not uri.startswith("mysql"):
        raise RuntimeError(
            f"[SkillBridge DB] FATAL: Database URI '{uri}' is not MySQL. "
            f"SQLite fallback is permanently disabled. MySQL is required."
        )

    # Ensure target MySQL database exists
    ensure_mysql_database_exists(app)

    app.config["DB_ENGINE_TYPE"] = "MySQL"
    print(f"[SkillBridge DB] Connecting to MySQL Server: {uri.split('@')[-1]}")

    db.init_app(app)
    return db
