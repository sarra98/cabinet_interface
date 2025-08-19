# 🏥 Secrétaire Médicale Virtuelle

## Description du Projet

Ce projet est une application de secrétaire médicale virtuelle qui permet de gérer les rendez-vous médicaux avec une interface moderne et intuitive. L'application combine un frontend Angular avec un backend Flask pour offrir une expérience utilisateur complète.

## 🚀 Technologies Utilisées

### Frontend
- **Angular 20** avec TypeScript
- **Angular Material** pour l'interface utilisateur
- **Reconnaissance vocale** Web Speech API
- **Design responsive** avec CSS moderne

### Backend
- **Flask** (Python) pour l'API REST
- **SQLAlchemy** pour la gestion de la base de données
- **CORS** activé pour les requêtes cross-origin
- **SQLite** base de données intégrée

## 📦 Structure du Projet

```
workspace/
├── src/                          # Code source Angular
│   ├── app/
│   │   ├── components/           # Composants Angular
│   │   ├── services/             # Services Angular
│   │   ├── app.component.*       # Composant principal
│   │   └── app.module.ts         # Module principal
│   ├── index.html                # Page HTML principale
│   └── styles.css                # Styles globaux
├── app.py                        # Serveur Flask principal
├── models.py                     # Modèles de base de données
├── ai_voice_service.py           # Service IA vocal
├── instance/
│   └── secretaire_medicale.db    # Base de données SQLite
├── proxy.conf.json               # Configuration proxy Angular
├── package.json                  # Dépendances Node.js
├── angular.json                  # Configuration Angular
└── pyproject.toml               # Dépendances Python
```

## 🛠️ Installation et Configuration

### Prérequis
- Python 3.11+
- Node.js 20+
- VS Code (recommandé)

### Installation des Dépendances

Les dépendances sont déjà installées dans l'environnement Replit, mais pour un environnement local :

```bash
# Dépendances Python
pip install flask flask-cors flask-sqlalchemy openai psycopg2-binary

# Dépendances Node.js
npm install
```

### Démarrage de l'Application

L'application est configurée avec deux workflows automatiques :

1. **Backend Server** (Port 8000)
   ```bash
   python app.py
   ```

2. **Frontend Server** (Port 5000)
   ```bash
   ng serve --host 0.0.0.0 --port 5000 --disable-host-check --proxy-config proxy.conf.json
   ```

## 🔧 Configuration VS Code

### Extensions Recommandées

Pour une expérience de développement optimale avec VS Code, installez ces extensions :

```json
{
  "recommendations": [
    "ms-python.python",
    "angular.ng-template",
    "ms-vscode.vscode-typescript-next",
    "bradlc.vscode-tailwindcss",
    "esbenp.prettier-vscode",
    "ms-python.flake8",
    "ms-python.pylint"
  ]
}
```

### Configuration du Workspace

Créez un fichier `.vscode/settings.json` :

```json
{
  "python.defaultInterpreterPath": "/usr/bin/python3",
  "python.linting.enabled": true,
  "python.linting.pylintEnabled": true,
  "typescript.preferences.importModuleSpecifier": "relative",
  "angular.experimental-ivy": true,
  "files.associations": {
    "*.html": "angular"
  },
  "emmet.includeLanguages": {
    "typescript": "html"
  }
}
```

## 📊 Base de Données

### Structure des Tables

#### Table `patients`
- `id` (Primary Key)
- `nom`, `prenom` (Obligatoires)
- `telephone`, `email`, `adresse`
- `date_naissance`
- `created_at`, `updated_at`

#### Table `rendez_vous`
- `id` (Primary Key)
- `patient_id` (Foreign Key → patients)
- `medecin_id` (Foreign Key → medecins)
- `date_rdv` (DateTime - Date et heure combinées)
- `motif`, `statut`, `notes`
- `duree` (en minutes)
- Champs de paiement (statut, montant, etc.)

#### Table `medecins`
- `id` (Primary Key)
- `nom`, `prenom`, `specialite`
- `telephone`, `email`
- `horaires` (JSON string)

### Utilisation de la Base de Données Existante

L'application utilise automatiquement la base de données `instance/secretaire_medicale.db` qui contient :
- 22 rendez-vous existants
- Patients avec données réelles
- Statuts variés (confirmé, planifié)

## 🎯 Fonctionnalités Principales

### 1. Interface Visuelle Interactive
- **Image cliquable** pour afficher les rendez-vous
- **SVG customisé** représentant un calendrier médical
- **Affichage des rendez-vous du jour** avec détails complets

### 2. Gestion des Rendez-vous
- **Liste complète** avec filtrage et recherche
- **Création de nouveaux rendez-vous**
- **Statuts colorés** (planifié, confirmé, terminé, etc.)

### 3. API REST Complète
- `GET /api/appointments` - Liste tous les rendez-vous
- `POST /api/appointments` - Crée un nouveau rendez-vous
- `POST /api/appointments/search` - Recherche par critères
- `POST /api/voice/process` - Traitement des commandes vocales

## 🎨 Interface Utilisateur

### Design Features
- **Gradient colorés** pour un look moderne
- **Material Design** avec Angular Material
- **Responsive** - S'adapte à tous les écrans
- **Animations CSS** pour les interactions
- **Interface en français** complète

### Onglets Principaux
1. **📋 Vérifier les Rendez-vous** - Liste complète avec recherche
2. **✏️ Nouveau Rendez-vous** - Formulaire de création
3. **🖼️ Interface Visuelle** - Image cliquable avec rendez-vous du jour

## 🔍 Débogage et Développement

### Logs Backend
Le serveur Flask affiche des logs détaillés :
```
INFO:__main__:Database tables created successfully
INFO:__main__:AI Voice Service initialized successfully
INFO:werkzeug:Running on http://127.0.0.1:8000
```

### Logs Frontend
Compilation Angular en temps réel avec rechargement automatique

### Proxy Configuration
Le fichier `proxy.conf.json` redirige `/api/*` vers `http://127.0.0.1:8000`

## 🚀 Déploiement

L'application est prête pour le déploiement sur Replit Deployments. Les ports sont configurés automatiquement :
- Frontend : Port 5000
- Backend : Port 8000

## 📝 Notes de Développement

### Changements Récents
- ✅ Transformation de l'interface vocale en interface visuelle
- ✅ Création d'un SVG calendrier interactif
- ✅ Correction des erreurs de modèles de données
- ✅ Configuration proxy corrigée
- ✅ Utilisation de la base de données existante

### Améliorations Possibles
- Intégration OpenAI pour l'IA vocale (nécessite clé API)
- Notifications en temps réel
- Export PDF des rendez-vous
- Gestion avancée des médecins

## 🤝 Support

Pour toute question ou problème :
1. Vérifiez que les deux serveurs sont en cours d'exécution
2. Consultez les logs dans la console
3. Vérifiez la configuration proxy
4. Testez l'API directement sur `http://localhost:8000/api/appointments`

## 📄 Licence

Projet de démonstration - Usage éducatif et professionnel autorisé.# cabinet_interface
# cabinet_medica
# cabinet_medica
