# -*- coding: utf-8 -*-
from flask import Flask, render_template_string, jsonify, request
from flask import send_from_directory
from flask_cors import CORS
import os
from datetime import datetime, date, timedelta

# Ensure instance folder exists
instance_path = os.path.join(os.getcwd(), 'instance')
os.makedirs(instance_path, exist_ok=True)
from models import db, RendezVous, Patient
from ai_voice_service import AIVoiceService
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__, instance_relative_config=True)

# Database configuration
app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(app.instance_path, 'secretaire_medicale.db')}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)
CORS(app)

def create_tables():
    with app.app_context():
        db.create_all()
        logger.info("Database tables created successfully")

create_tables()

def create_sample_data():
    with app.app_context():
        if Patient.query.first():
            return
        # sample patients and appointments omitted for brevity
        # add your sample data here
        pass

create_sample_data()

# Route pour servir index.html depuis le dossier src
@app.route('/')
def index():
    return send_from_directory('src', 'index.html')

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    })

@app.route('/api/appointments', methods=['GET'])
def get_appointments():
    appointments = RendezVous.query.all()
    result = []
    for rdv in appointments:
        patient = Patient.query.get(rdv.patient_id)
        result.append({
            'id': rdv.id,
            'patient_nom': patient.nom if patient else None,
            'patient_prenom': patient.prenom if patient else None,
            'patient_telephone': patient.telephone if patient else None,
            'date_rdv': rdv.date_rdv.isoformat() if rdv.date_rdv else None,
            'motif': rdv.motif,
            'statut': rdv.statut
        })
    return jsonify({'appointments': result, 'total': len(result)})


# Recherche de rendez-vous par nom, prénom ou téléphone
@app.route('/api/appointments/search', methods=['POST'])
def search_appointments():
    data = request.get_json()
    nom = data.get('nom', '').lower()
    prenom = data.get('prenom', '').lower()
    telephone = data.get('telephone', '').lower()
    query = db.session.query(RendezVous, Patient).join(Patient, RendezVous.patient_id == Patient.id)
    if nom:
        query = query.filter(Patient.nom.ilike(f'%{nom}%'))
    if prenom:
        query = query.filter(Patient.prenom.ilike(f'%{prenom}%'))
    if telephone:
        query = query.filter(Patient.telephone.ilike(f'%{telephone}%'))
    results = []
    for rdv, patient in query.all():
        results.append({
            'id': rdv.id,
            'patient_nom': patient.nom,
            'patient_prenom': getattr(patient, 'prenom', ''),
            'patient_telephone': getattr(patient, 'telephone', ''),
            'date_rdv': rdv.date_rdv.isoformat() if rdv.date_rdv else None,
            'motif': rdv.motif,
            'statut': rdv.statut
        })
    return jsonify({'appointments': results, 'total': len(results)})

# Calendrier interactif : noms des patients ayant un RDV chaque jour (hors dimanche)
@app.route('/api/appointments/calendar', methods=['GET'])
def calendar_appointments():
    query = db.session.query(RendezVous, Patient).join(Patient, RendezVous.patient_id == Patient.id)
    results = {}
    for rdv, patient in query.all():
        if rdv.date_rdv and rdv.date_rdv.weekday() != 6:  # 6 = dimanche
            date_str = rdv.date_rdv.strftime('%Y-%m-%d')
            if date_str not in results:
                results[date_str] = []
            results[date_str].append(f"{patient.nom} {getattr(patient, 'prenom', '')}")
    return jsonify(results)

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Ressource non trouvée'}), 404

@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return jsonify({'error': 'Erreur interne du serveur'}), 500

@app.route('/favicon.ico')
def favicon():
    return '', 204

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000,debug=True)