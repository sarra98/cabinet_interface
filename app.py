from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from datetime import datetime, date, timedelta
from models import db, RendezVous, Patient
from ai_voice_service import AIVoiceService
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Database configuration - Using existing SQLite database
import os
db_path = os.path.join(os.getcwd(), 'instance', 'secretaire_medicale.db')
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize extensions
db.init_app(app)
CORS(app)

def create_tables():
    """Create database tables if they don't exist"""
    try:
        with app.app_context():
            db.create_all()
            logger.info("Database tables created successfully")
    except Exception as e:
        logger.error(f"Error creating database tables: {e}")

# Initialize tables
create_tables()

def create_sample_data():
    """Create sample data for testing"""
    try:
        with app.app_context():
            # Check if data already exists
            if Patient.query.first():
                return
            
            # Create sample patients
            patients_data = [
                {
                    'nom': 'Dupont',
                    'prenom': 'Marie',
                    'telephone': '0123456789',
                    'email': 'marie.dupont@email.com'
                },
                {
                    'nom': 'Martin',
                    'prenom': 'Pierre',
                    'telephone': '0987654321',
                    'email': 'pierre.martin@email.com'
                },
                {
                    'nom': 'Durand',
                    'prenom': 'Sophie',
                    'telephone': '0567891234',
                    'email': 'sophie.durand@email.com'
                }
            ]
            
            for patient_data in patients_data:
                patient = Patient()
                patient.nom = patient_data['nom']
                patient.prenom = patient_data['prenom']
                patient.telephone = patient_data['telephone']
                patient.email = patient_data['email']
                db.session.add(patient)
            
            db.session.commit()
            
            # Create sample appointments
            appointments_data = [
                {
                    'patient_id': 1,
                    'date_rdv': datetime.combine(date.today(), datetime.strptime('09:00', '%H:%M').time()),
                    'motif': 'Consultation générale',
                    'statut': 'planifié',
                    'medecin_id': 1
                },
                {
                    'patient_id': 2,
                    'date_rdv': datetime.combine(date.today(), datetime.strptime('14:30', '%H:%M').time()),
                    'motif': 'Suivi médical',
                    'statut': 'confirmé',
                    'medecin_id': 1
                },
                {
                    'patient_id': 3,
                    'date_rdv': datetime.combine(date.today() + timedelta(days=1), datetime.strptime('10:15', '%H:%M').time()),
                    'motif': 'Examen de routine',
                    'statut': 'planifié',
                    'medecin_id': 1
                }
            ]
            
            # Create a default doctor if not exists
            if not db.session.query(db.session.query(Patient).exists()).scalar():
                from models import Medecin
                medecin = Medecin()
                medecin.nom = 'Docteur'
                medecin.prenom = 'Martin'
                medecin.specialite = 'Médecine générale'
                medecin.telephone = '0123456789'
                medecin.email = 'dr.martin@cabinet.com'
                db.session.add(medecin)
                db.session.commit()
            
            for rdv_data in appointments_data:
                appointment = RendezVous()
                appointment.patient_id = rdv_data['patient_id']
                appointment.medecin_id = rdv_data['medecin_id']
                appointment.date_rdv = rdv_data['date_rdv']
                appointment.motif = rdv_data['motif']
                appointment.statut = rdv_data['statut']
                db.session.add(appointment)
            
            db.session.commit()
            logger.info("Sample data created successfully")
            
    except Exception as e:
        logger.error(f"Error creating sample data: {e}")

# Create sample data
create_sample_data()

# Initialize AI Voice Service
try:
    ai_voice_service = AIVoiceService()
    logger.info("AI Voice Service initialized successfully")
except Exception as e:
    logger.error(f"Failed to initialize AI Voice Service: {e}")
    ai_voice_service = None

@app.route('/api/appointments', methods=['GET'])
def get_appointments():
    """Get all appointments with patient information"""
    try:
        # Simple query without join to avoid SSL issues
        appointments = RendezVous.query.all()
        
        result = []
        for rdv in appointments:
            # Get patient info separately
            patient = Patient.query.get(rdv.patient_id) if rdv.patient_id else None
            
            result.append({
                'id': rdv.id,
                'patient_nom': patient.nom if patient else 'Inconnu',
                'patient_prenom': patient.prenom if patient else 'Inconnu',
                'patient_telephone': patient.telephone if patient else '',
                'date_rdv': rdv.date_rdv.strftime('%Y-%m-%d') if rdv.date_rdv else None,
                'heure_rdv': rdv.date_rdv.strftime('%H:%M') if rdv.date_rdv else None,
                'motif': rdv.motif,
                'statut': rdv.statut,
                'created_at': rdv.created_at.isoformat() if rdv.created_at else None
            })
        
        return jsonify({
            'appointments': result,
            'total': len(result)
        })
        
    except Exception as e:
        logger.error(f"Error fetching appointments: {e}")
        return jsonify({'error': 'Erreur lors de la récupération des rendez-vous'}), 500

@app.route('/api/appointments/search', methods=['POST'])
def search_appointments():
    """Search appointments by voice or text query"""
    try:
        data = request.get_json()
        query_text = data.get('query', '').lower()
        
        if not query_text:
            return jsonify({'error': 'Requête vide'}), 400
        
        # Search logic for voice/text queries
        appointments = RendezVous.query.all()
        results = []
        
        for rdv in appointments:
            # Get patient info separately
            patient = Patient.query.get(rdv.patient_id) if rdv.patient_id else None
            if not patient:
                continue
                
            # Search in patient names, date, time, and reason
            heure_rdv = rdv.date_rdv.strftime('%H:%M') if rdv.date_rdv else ''
            searchable_text = f"{patient.nom} {patient.prenom} {rdv.motif} {heure_rdv}".lower()
            
            if query_text in searchable_text:
                results.append({
                    'id': rdv.id,
                    'patient_nom': patient.nom,
                    'patient_prenom': patient.prenom,
                    'patient_telephone': patient.telephone,
                    'date_rdv': rdv.date_rdv.isoformat() if rdv.date_rdv else None,
                    'heure_rdv': rdv.date_rdv.strftime('%H:%M') if rdv.date_rdv else None,
                    'motif': rdv.motif,
                    'statut': rdv.statut,
                    'created_at': rdv.created_at.isoformat() if rdv.created_at else None
                })
        
        return jsonify({
            'appointments': results,
            'total': len(results),
            'query': query_text
        })
        
    except Exception as e:
        logger.error(f"Error searching appointments: {e}")
        return jsonify({'error': 'Erreur lors de la recherche'}), 500

@app.route('/api/voice/process', methods=['POST'])
def process_voice_command():
    """Process voice commands using AI"""
    try:
        if not ai_voice_service:
            return jsonify({'error': 'Service IA non disponible'}), 503
        
        data = request.get_json()
        transcript = data.get('transcript', '')
        
        if not transcript:
            return jsonify({'error': 'Transcription vide'}), 400
        
        # Préparer le contexte
        context = {
            'current_date': datetime.now().strftime('%Y-%m-%d'),
            'appointments_count': db.session.query(RendezVous).count()
        }
        
        # Traiter la commande avec l'IA
        ai_response = ai_voice_service.process_voice_command(transcript, context)
        
        # Exécuter l'action demandée
        action_result = execute_ai_action(ai_response)
        
        # Générer une réponse naturelle
        natural_response = ai_voice_service.generate_natural_response(action_result, transcript)
        
        return jsonify({
            'original_transcript': transcript,
            'ai_interpretation': ai_response,
            'action_result': action_result,
            'response_text': natural_response,
            'success': True
        })
        
    except Exception as e:
        logger.error(f"Error processing voice command: {e}")
        return jsonify({
            'error': 'Erreur lors du traitement de la commande vocale',
            'response_text': 'Désolé, je n\'ai pas pu traiter votre demande.',
            'success': False
        }), 500

@app.route('/api/voice/extract-details', methods=['POST'])
def extract_appointment_details():
    """Extract appointment details from voice command"""
    try:
        if not ai_voice_service:
            return jsonify({'error': 'Service IA non disponible'}), 503
        
        data = request.get_json()
        transcript = data.get('transcript', '')
        
        if not transcript:
            return jsonify({'error': 'Transcription vide'}), 400
        
        details = ai_voice_service.extract_appointment_details(transcript)
        
        return jsonify({
            'transcript': transcript,
            'extracted_details': details,
            'success': True
        })
        
    except Exception as e:
        logger.error(f"Error extracting appointment details: {e}")
        return jsonify({'error': 'Erreur lors de l\'extraction des détails'}), 500

def execute_ai_action(ai_response):
    """Execute the action determined by AI"""
    try:
        action = ai_response.get('action', '')
        parameters = ai_response.get('parameters', {})
        
        if action == 'search_appointments':
            return search_appointments_ai(parameters)
        elif action == 'list_today':
            return get_today_appointments_ai()
        elif action == 'list_all':
            return get_all_appointments_ai()
        elif action == 'confirm_appointment':
            return confirm_appointment_ai(parameters)
        elif action == 'get_patient_info':
            return get_patient_info_ai(parameters)
        elif action == 'check_availability':
            return check_availability_ai(parameters)
        else:
            return {
                'action': action,
                'success': True,
                'message': 'Action reconnue mais pas encore implémentée',
                'data': []
            }
            
    except Exception as e:
        logger.error(f"Error executing AI action: {e}")
        return {
            'action': 'error',
            'success': False,
            'message': 'Erreur lors de l\'exécution de l\'action',
            'data': []
        }

def search_appointments_ai(parameters):
    """Search appointments based on AI parameters"""
    try:
        appointments = RendezVous.query.all()
        
        results = []
        for rdv in appointments:
            # Get patient info separately
            patient = Patient.query.get(rdv.patient_id) if rdv.patient_id else None
            if not patient:
                continue
            
            # Filter by patient name
            if parameters.get('patient_name'):
                name_parts = parameters['patient_name'].split()
                name_match = False
                for part in name_parts:
                    if (part.lower() in patient.nom.lower() or 
                        part.lower() in patient.prenom.lower()):
                        name_match = True
                        break
                if not name_match:
                    continue
            
            # Filter by date
            if parameters.get('date'):
                try:
                    filter_date = datetime.strptime(parameters['date'], '%Y-%m-%d').date()
                    if rdv.date_rdv != filter_date:
                        continue
                except ValueError:
                    pass
            
            # Filter by time
            if parameters.get('time'):
                if parameters['time'].lower() not in rdv.heure_rdv.lower():
                    continue
            
            results.append({
                'id': rdv.id,
                'patient_nom': patient.nom,
                'patient_prenom': patient.prenom,
                'patient_telephone': patient.telephone,
                'date_rdv': rdv.date_rdv.isoformat() if rdv.date_rdv else None,
                'heure_rdv': rdv.heure_rdv,
                'motif': rdv.motif,
                'statut': rdv.statut
            })
        
        return {
            'action': 'search_appointments',
            'success': True,
            'message': f'{len(results)} rendez-vous trouvé(s)',
            'data': results,
            'count': len(results)
        }
        
    except Exception as e:
        logger.error(f"Error in search_appointments_ai: {e}")
        return {
            'action': 'search_appointments',
            'success': False,
            'message': 'Erreur lors de la recherche',
            'data': []
        }

def get_today_appointments_ai():
    """Get today's appointments"""
    try:
        today = date.today()
        appointments = RendezVous.query.filter(RendezVous.date_rdv == today).all()
        
        results = []
        for rdv in appointments:
            # Get patient info separately
            patient = Patient.query.get(rdv.patient_id) if rdv.patient_id else None
            if not patient:
                continue
                
            results.append({
                'id': rdv.id,
                'patient_nom': patient.nom,
                'patient_prenom': patient.prenom,
                'patient_telephone': patient.telephone,
                'date_rdv': rdv.date_rdv.isoformat(),
                'heure_rdv': rdv.heure_rdv,
                'motif': rdv.motif,
                'statut': rdv.statut
            })
        
        return {
            'action': 'list_today',
            'success': True,
            'message': f'{len(results)} rendez-vous aujourd\'hui',
            'data': results,
            'count': len(results)
        }
        
    except Exception as e:
        logger.error(f"Error in get_today_appointments_ai: {e}")
        return {
            'action': 'list_today',
            'success': False,
            'message': 'Erreur lors de la récupération des rendez-vous',
            'data': []
        }

def get_all_appointments_ai():
    """Get all appointments"""
    try:
        appointments = RendezVous.query.all()
        
        results = []
        for rdv in appointments:
            # Get patient info separately
            patient = Patient.query.get(rdv.patient_id) if rdv.patient_id else None
            if not patient:
                continue
                
            results.append({
                'id': rdv.id,
                'patient_nom': patient.nom,
                'patient_prenom': patient.prenom,
                'patient_telephone': patient.telephone,
                'date_rdv': rdv.date_rdv.isoformat() if rdv.date_rdv else None,
                'heure_rdv': rdv.heure_rdv,
                'motif': rdv.motif,
                'statut': rdv.statut
            })
        
        return {
            'action': 'list_all',
            'success': True,
            'message': f'{len(results)} rendez-vous au total',
            'data': results,
            'count': len(results)
        }
        
    except Exception as e:
        logger.error(f"Error in get_all_appointments_ai: {e}")
        return {
            'action': 'list_all',
            'success': False,
            'message': 'Erreur lors de la récupération des rendez-vous',
            'data': []
        }

def confirm_appointment_ai(parameters):
    """Confirm an appointment"""
    try:
        # Find appointment to confirm
        appointments = RendezVous.query.filter(RendezVous.statut == 'planifié').all()
        
        appointment = None
        for rdv in appointments:
            patient = Patient.query.get(rdv.patient_id) if rdv.patient_id else None
            if not patient:
                continue
            
            match = True
            
            if parameters.get('time'):
                if parameters['time'].lower() not in rdv.heure_rdv.lower():
                    match = False
            
            if parameters.get('patient_name') and match:
                name_parts = parameters['patient_name'].split()
                name_match = False
                for part in name_parts:
                    if (part.lower() in patient.nom.lower() or 
                        part.lower() in patient.prenom.lower()):
                        name_match = True
                        break
                if not name_match:
                    match = False
            
            if match:
                appointment = rdv
                break
        
        if appointment:
            patient = Patient.query.get(appointment.patient_id)
            appointment.statut = 'confirmé'
            db.session.commit()
            
            if patient:
                return {
                    'action': 'confirm_appointment',
                    'success': True,
                    'message': f'Rendez-vous confirmé pour {patient.prenom} {patient.nom}',
                    'data': [{
                        'id': appointment.id,
                        'patient_nom': patient.nom,
                        'patient_prenom': patient.prenom,
                        'date_rdv': appointment.date_rdv.isoformat(),
                        'heure_rdv': appointment.heure_rdv,
                        'statut': appointment.statut
                    }]
                }
            else:
                return {
                    'action': 'confirm_appointment',
                    'success': False,
                    'message': 'Erreur: patient non trouvé',
                    'data': []
                }
        else:
            return {
                'action': 'confirm_appointment',
                'success': False,
                'message': 'Aucun rendez-vous à confirmer trouvé',
                'data': []
            }
            
    except Exception as e:
        logger.error(f"Error in confirm_appointment_ai: {e}")
        return {
            'action': 'confirm_appointment',
            'success': False,
            'message': 'Erreur lors de la confirmation',
            'data': []
        }

def get_patient_info_ai(parameters):
    """Get patient information"""
    try:
        if not parameters.get('patient_name'):
            return {
                'action': 'get_patient_info',
                'success': False,
                'message': 'Nom du patient requis',
                'data': []
            }
        
        name_parts = parameters['patient_name'].split()
        all_patients = Patient.query.all()
        
        patients = []
        for patient in all_patients:
            name_match = False
            for part in name_parts:
                if (part.lower() in patient.nom.lower() or 
                    part.lower() in patient.prenom.lower()):
                    name_match = True
                    break
            if name_match:
                patients.append(patient)
        
        results = []
        for patient in patients:
            # Get patient's appointments
            appointments = db.session.query(RendezVous).filter(
                RendezVous.patient_id == patient.id
            ).all()
            
            results.append({
                'id': patient.id,
                'nom': patient.nom,
                'prenom': patient.prenom,
                'telephone': patient.telephone,
                'email': patient.email,
                'appointments_count': len(appointments)
            })
        
        return {
            'action': 'get_patient_info',
            'success': True,
            'message': f'{len(results)} patient(s) trouvé(s)',
            'data': results,
            'count': len(results)
        }
        
    except Exception as e:
        logger.error(f"Error in get_patient_info_ai: {e}")
        return {
            'action': 'get_patient_info',
            'success': False,
            'message': 'Erreur lors de la recherche du patient',
            'data': []
        }

def check_availability_ai(parameters):
    """Check availability for a specific date/time"""
    try:
        if not parameters.get('date'):
            return {
                'action': 'check_availability',
                'success': False,
                'message': 'Date requise pour vérifier les disponibilités',
                'data': []
            }
        
        try:
            check_date = datetime.strptime(parameters['date'], '%Y-%m-%d').date()
        except ValueError:
            return {
                'action': 'check_availability',
                'success': False,
                'message': 'Format de date invalide',
                'data': []
            }
        
        appointments = db.session.query(RendezVous).filter(
            RendezVous.date_rdv == check_date
        ).all()
        
        occupied_times = [rdv.date_rdv.strftime('%H:%M') if rdv.date_rdv else '' for rdv in appointments]
        
        return {
            'action': 'check_availability',
            'success': True,
            'message': f'{len(appointments)} rendez-vous le {check_date}',
            'data': {
                'date': check_date.isoformat(),
                'occupied_times': occupied_times,
                'appointments_count': len(appointments)
            }
        }
        
    except Exception as e:
        logger.error(f"Error in check_availability_ai: {e}")
        return {
            'action': 'check_availability',
            'success': False,
            'message': 'Erreur lors de la vérification des disponibilités',
            'data': []
        }

@app.route('/api/appointments/<int:appointment_id>/verify', methods=['POST'])
def verify_appointment(appointment_id):
    """Verify an appointment"""
    try:
        appointment = RendezVous.query.get_or_404(appointment_id)
        appointment.statut = 'confirmé'
        db.session.commit()
        
        return jsonify({
            'message': 'Rendez-vous confirmé avec succès',
            'appointment_id': appointment_id
        })
        
    except Exception as e:
        logger.error(f"Error verifying appointment: {e}")
        return jsonify({'error': 'Erreur lors de la confirmation du rendez-vous'}), 500

@app.route('/api/appointments', methods=['POST'])
def create_appointment():
    """Create a new appointment"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['patient_nom', 'patient_prenom', 'date_rdv', 'heure_rdv']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Champ requis manquant: {field}'}), 400
        
        # Create or get patient
        patient = Patient.query.filter_by(
            nom=data['patient_nom'],
            prenom=data['patient_prenom']
        ).first()
        
        if not patient:
            patient = Patient()
            patient.nom = data['patient_nom']
            patient.prenom = data['patient_prenom']
            patient.telephone = data.get('patient_telephone', '')
            patient.email = data.get('patient_email', '')
            patient.adresse = data.get('patient_adresse', '')
            db.session.add(patient)
            db.session.flush()
        
        # Create appointment
        appointment = RendezVous()
        appointment.patient_id = patient.id
        appointment.medecin_id = 1  # Default doctor
        # Combine date and time
        datetime_str = f"{data['date_rdv']} {data['heure_rdv']}"
        appointment.date_rdv = datetime.strptime(datetime_str, '%Y-%m-%d %H:%M')
        appointment.motif = data.get('motif', '')
        appointment.statut = 'planifié'
        
        db.session.add(appointment)
        db.session.commit()
        
        return jsonify({
            'message': 'Rendez-vous créé avec succès',
            'appointment_id': appointment.id
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error creating appointment: {e}")
        return jsonify({'error': 'Erreur lors de la création du rendez-vous'}), 500

@app.route('/')
def index():
    """Root endpoint - API information"""
    return jsonify({
        'message': 'API Secrétaire Médicale Virtuelle',
        'version': '1.0.0',
        'endpoints': {
            'health': '/api/health',
            'appointments': '/api/appointments',
            'search': '/api/appointments/search',
            'voice': '/api/voice/process',
            'extract': '/api/voice/extract-details'
        },
        'status': 'running'
    })

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    })

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Ressource non trouvée'}), 404

@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return jsonify({'error': 'Erreur interne du serveur'}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8000, debug=True)
