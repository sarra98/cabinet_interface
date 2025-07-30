import os
import sqlite3
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

def init_database():
    """Initialize the database with existing data if available"""
    try:
        # Check if we have existing database files
        existing_db = None
        for filename in ['secretaire_medicale_1753909762643.db', 'secretaire_medicale.db']:
            if os.path.exists(filename):
                existing_db = filename
                break
        
        if existing_db:
            logger.info(f"Found existing database: {existing_db}")
            # Copy or use existing database
            return existing_db
        else:
            logger.info("No existing database found, will create new one")
            return create_new_database()
            
    except Exception as e:
        logger.error(f"Error initializing database: {e}")
        return None

def create_new_database():
    """Create a new database with proper schema"""
    db_path = 'secretaire_medicale.db'
    
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Create patients table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS patients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nom VARCHAR(100) NOT NULL,
                prenom VARCHAR(100) NOT NULL,
                telephone VARCHAR(20),
                email VARCHAR(120),
                adresse TEXT,
                date_naissance DATE,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Create rendez_vous table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS rendez_vous (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_id INTEGER NOT NULL,
                date_rdv DATE NOT NULL,
                heure_rdv VARCHAR(10) NOT NULL,
                motif TEXT,
                statut VARCHAR(20) DEFAULT 'planifié',
                notes TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (patient_id) REFERENCES patients (id)
            )
        ''')
        
        # Create medecins table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS medecins (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nom VARCHAR(100) NOT NULL,
                prenom VARCHAR(100) NOT NULL,
                specialite VARCHAR(100),
                telephone VARCHAR(20),
                email VARCHAR(120),
                horaires TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
        
        logger.info(f"New database created: {db_path}")
        return db_path
        
    except Exception as e:
        logger.error(f"Error creating new database: {e}")
        return None

def migrate_existing_data():
    """Migrate data from existing database if needed"""
    # This function can be implemented to migrate data from the uploaded .db files
    # For now, we'll assume the existing database structure is compatible
    pass

if __name__ == "__main__":
    init_database()
