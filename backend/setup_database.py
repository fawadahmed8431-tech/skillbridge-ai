import sys
from pathlib import Path

# Add backend directory to path
sys.path.insert(0, str(Path(__file__).resolve().parent))

from app import app, db
from seed_data import seed_database

def setup():
    print("=" * 60)
    print("SkillBridge AI - Database Initialization & Seed Utility")
    print(f"Database Target: {app.config.get('SQLALCHEMY_DATABASE_URI')}")
    print("=" * 60)
    
    with app.app_context():
        print("Creating all database tables...")
        db.create_all()
        print("Tables created successfully.")
        
        print("Seeding demo students, admins, master skills, jobs, and learning resources...")
        seed_database()
        print("Seeding complete!")
        print("\nDefault Credentials:")
        print("  - Student Login: rahul.sharma@example.com / password123")
        print("  - Admin Login:   admin@skillbridge.ai / admin123")
        print("=" * 60)

if __name__ == "__main__":
    setup()
