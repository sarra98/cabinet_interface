# Medical Secretary Virtual Assistant

## Overview

This is a bilingual (French) medical secretary virtual assistant application that combines Angular frontend with Flask backend to manage medical appointments. The system features voice recognition capabilities, allowing users to interact with the application through speech commands for appointment management.

## User Preferences

Preferred communication style: Simple, everyday language.
Interface preference: Visual interface with clickable images instead of voice interface.
Database preference: Use existing secretaire_medicale.db database with real data.
Development environment: VS Code configuration and documentation requested.

## System Architecture

### Frontend Architecture
- **Framework**: Angular 15+ with TypeScript
- **UI Library**: Angular Material with custom CSS styling
- **Architecture Pattern**: Component-based architecture with services
- **Voice Integration**: Web Speech API for speech recognition and synthesis
- **Responsive Design**: Mobile-first approach with Material Design principles

### Backend Architecture
- **Framework**: Flask (Python) with RESTful API design
- **ORM**: SQLAlchemy for database operations
- **Database**: SQLite for development (can be upgraded to PostgreSQL)
- **CORS**: Enabled for cross-origin requests from frontend

### Data Storage Solutions
- **Primary Database**: SQLite (development) with migration path to PostgreSQL
- **Schema**: Three main entities - Patients, RendezVous (Appointments), and Medecins (Doctors)
- **ORM Models**: Flask-SQLAlchemy models with relationships and cascade delete

## Recent Changes (July 31, 2025)

✅ Transformed voice interface to visual interface with clickable SVG calendar
✅ Fixed backend database model errors (removed heure_rdv field conflicts)
✅ Corrected proxy configuration (127.0.0.1:8000 instead of old IP)
✅ Connected to existing secretaire_medicale.db with 22 real appointments
✅ Added comprehensive VS Code configuration and documentation
✅ Created interactive appointment display for today's appointments
✅ Added modern CSS styling with gradients and animations
✅ Removed "Nouveau Rendez-vous" tab to simplify interface
✅ Removed appointment count display from mat-card header for cleaner interface
✅ Clean search interface - only shows filtered results when searching by name, surname or phone
✅ Empty interface by default - no appointments shown until user searches
✅ Search instruction message when mat-card is empty
✅ Renamed "Interface Visuelle" to "📅 Calendrier Interactif" for better user experience
✅ Click on calendar image now shows today's appointments specifically
✅ Updated visual interface with improved functionality and better naming

## Key Components

### Frontend Components
1. **AppComponent**: Main application shell with header and time display
2. **AppointmentListComponent**: Table-based appointment management with filtering
3. **VoiceInterfaceComponent**: Speech recognition interface with voice commands

### Backend Components
1. **Flask Application** (`app.py`): Main API server with appointment endpoints
2. **Database Models** (`models.py`): SQLAlchemy models for data entities
3. **Database Initialization** (`database.py`): Database setup and migration utilities

### Services
1. **SpeechService**: Handles Web Speech API for recognition and synthesis
2. **AppointmentService**: HTTP client service for API communication

## Data Flow

### Appointment Management Flow
1. User requests appointments through web interface or voice commands
2. Frontend service makes HTTP requests to Flask API
3. Flask queries SQLite database through SQLAlchemy ORM
4. Data returned as JSON and displayed in Angular Material table
5. Voice responses provided through speech synthesis

### Voice Command Flow
1. User activates microphone through voice interface
2. Web Speech API captures and transcripts speech
3. Voice commands processed and mapped to application actions
4. Actions executed (search, filter, display appointments)
5. Results spoken back to user via text-to-speech

## External Dependencies

### Frontend Dependencies
- Angular Material: UI components and theming
- Web Speech API: Browser-native speech recognition
- RxJS: Reactive programming for data streams
- Angular HTTP Client: API communication

### Backend Dependencies
- Flask: Web framework
- Flask-SQLAlchemy: Database ORM
- Flask-CORS: Cross-origin resource sharing
- SQLite: Database engine (development)

### Development Tools
- Angular CLI: Project scaffolding and build tools
- TypeScript: Type-safe JavaScript development
- Material Icons: Icon library

## Deployment Strategy

### Development Environment
- Frontend: Angular CLI dev server (typically port 4200)
- Backend: Flask development server (configured for port 8000)
- Database: Local SQLite file-based storage

### Production Considerations
- **Database Migration**: Designed to support PostgreSQL upgrade from SQLite
- **API Configuration**: Environment-based database URL configuration
- **CORS Configuration**: Proper origin configuration for production domains
- **Static Assets**: Angular production build with optimized bundles

### Key Features
1. **Bilingual Support**: French language interface and voice commands
2. **Voice Recognition**: Natural language processing for appointment queries
3. **Real-time Updates**: Live appointment status and time display
4. **Responsive Design**: Works on desktop and mobile devices
5. **Filter and Search**: Multiple ways to find and organize appointments
6. **Accessibility**: Material Design compliance and voice interface

### Database Schema
- **Patients**: Personal information, contact details, relationships to appointments
- **RendezVous**: Appointment scheduling with status tracking
- **Medecins**: Doctor information and specialties (expandable)

The application is designed for medical office environments where voice interaction can improve efficiency and accessibility for staff managing patient appointments.