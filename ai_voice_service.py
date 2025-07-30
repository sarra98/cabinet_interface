import os
import json
import logging
import re
from typing import Dict, List, Any, Optional
from datetime import datetime, date, timedelta
from openai import OpenAI

logger = logging.getLogger(__name__)

class AIVoiceService:
    """Service AI pour traiter les commandes vocales en langage naturel"""
    
    def __init__(self):
        api_key = os.environ.get("OPENAI_API_KEY")
        self.use_openai = api_key and api_key.startswith("sk-")
        
        if self.use_openai:
            self.client = OpenAI(api_key=api_key)
        else:
            self.client = None
            logger.warning("OpenAI API key not configured properly, using fallback mode")
        
        self.conversation_history = []
    
    def process_voice_command(self, transcript: str, context: Optional[Dict] = None) -> Dict[str, Any]:
        """
        Traite une commande vocale avec IA et retourne les actions à effectuer
        
        Args:
            transcript: Texte de la commande vocale
            context: Contexte additionnel (rendez-vous actuels, date, etc.)
        
        Returns:
            Dict contenant l'action, les paramètres et la réponse
        """
        try:
            if self.use_openai and self.client:
                system_prompt = self._get_system_prompt()
                user_message = self._format_user_message(transcript, context)
                
                response = self.client.chat.completions.create(
                    model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_message}
                    ],
                    response_format={"type": "json_object"},
                    temperature=0.7,
                    max_tokens=500
                )
                
                result = json.loads(response.choices[0].message.content)
            else:
                # Mode fallback avec parsing simple
                result = self._parse_command_fallback(transcript, context)
            
            # Ajouter à l'historique de conversation
            self.conversation_history.append({
                "user_input": transcript,
                "ai_response": result,
                "timestamp": datetime.now().isoformat()
            })
            
            return result
            
        except Exception as e:
            logger.error(f"Erreur lors du traitement de la commande vocale: {e}")
            return {
                "action": "error",
                "response": "Désolé, je n'ai pas pu traiter votre demande. Pouvez-vous répéter ?",
                "confidence": 0.0
            }
    
    def _get_system_prompt(self) -> str:
        """Retourne le prompt système pour l'IA"""
        return """Vous êtes une secrétaire médicale virtuelle intelligente. Votre rôle est d'analyser les commandes vocales et de les convertir en actions précises.

CONTEXTE MÉDICAL:
- Vous travaillez dans un cabinet médical
- Vous gérez les rendez-vous des patients
- Vous communiquez en français professionnel mais accessible

ACTIONS DISPONIBLES:
1. "search_appointments" - Rechercher des rendez-vous
2. "list_today" - Afficher les rendez-vous d'aujourd'hui
3. "list_all" - Afficher tous les rendez-vous
4. "confirm_appointment" - Confirmer un rendez-vous
5. "get_patient_info" - Obtenir les informations d'un patient
6. "check_availability" - Vérifier les disponibilités
7. "general_info" - Informations générales ou aide

RÉPONSE REQUISE (JSON):
{
  "action": "nom_de_l_action",
  "parameters": {
    "patient_name": "nom si mentionné",
    "date": "date si mentionnée (YYYY-MM-DD)",
    "time": "heure si mentionnée",
    "search_query": "termes de recherche"
  },
  "response": "réponse vocale naturelle en français",
  "confidence": 0.95
}

EXEMPLES DE COMMANDES:
- "Est-ce que Marie Dupont a un rendez-vous demain ?" → search_appointments avec patient_name et date
- "Quels sont les rendez-vous d'aujourd'hui ?" → list_today
- "Confirmer le rendez-vous de 14h" → confirm_appointment avec time
- "Y a-t-il de la place vendredi matin ?" → check_availability avec date

Analysez la commande et répondez en JSON uniquement."""

    def _format_user_message(self, transcript: str, context: Optional[Dict] = None) -> str:
        """Formate le message utilisateur avec le contexte"""
        message = f"Commande vocale: '{transcript}'"
        
        if context:
            message += f"\n\nContexte actuel:"
            if "current_date" in context:
                message += f"\n- Date actuelle: {context['current_date']}"
            if "appointments_count" in context:
                message += f"\n- Nombre de rendez-vous: {context['appointments_count']}"
            if "last_search" in context:
                message += f"\n- Dernière recherche: {context['last_search']}"
        
        message += "\n\nAnalysez cette commande et retournez la réponse en JSON."
        return message
    
    def generate_natural_response(self, action_result: Dict, original_query: str) -> str:
        """
        Génère une réponse naturelle basée sur le résultat d'une action
        
        Args:
            action_result: Résultat de l'action effectuée
            original_query: Requête originale de l'utilisateur
        
        Returns:
            Réponse naturelle en français
        """
        try:
            prompt = f"""Générez une réponse vocale naturelle et professionnelle pour une secrétaire médicale.

REQUÊTE ORIGINALE: "{original_query}"

RÉSULTAT DE L'ACTION:
{json.dumps(action_result, indent=2, ensure_ascii=False)}

Consignes:
- Réponse en français professionnel mais chaleureux
- Maximum 2 phrases
- Adaptée au contexte médical
- Mentionnez les informations importantes (noms, dates, heures)

Répondez uniquement avec le texte de la réponse, sans introduction."""
            
            if self.use_openai and self.client:
                response = self.client.chat.completions.create(
                    model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
                    messages=[{"role": "user", "content": prompt}],
                    temperature=0.7,
                    max_tokens=100
                )
                
                return response.choices[0].message.content.strip()
            else:
                # Mode fallback
                ai_result = action_result.get("ai_interpretation", {})
                return self._generate_response_fallback(action_result, ai_result)
            
        except Exception as e:
            logger.error(f"Erreur lors de la génération de réponse: {e}")
            return "Votre demande a été traitée."
    
    def extract_appointment_details(self, transcript: str) -> Dict[str, Any]:
        """
        Extrait les détails d'un rendez-vous à partir d'une commande vocale
        
        Args:
            transcript: Transcription de la commande vocale
        
        Returns:
            Dict avec les détails extraits
        """
        try:
            prompt = f"""Extrayez les informations de rendez-vous médical de cette commande vocale:

"{transcript}"

Retournez un JSON avec les champs suivants (null si non mentionné):
{{
  "patient_nom": "nom de famille",
  "patient_prenom": "prénom", 
  "date": "YYYY-MM-DD ou null",
  "heure": "HH:MM ou null",
  "motif": "raison du rendez-vous ou null",
  "telephone": "numéro de téléphone ou null",
  "action_type": "create|search|modify|cancel"
}}

Exemples:
- "Prendre rendez-vous pour Marie Dupont demain à 14h" → create
- "Annuler le rendez-vous de Pierre Martin" → cancel
- "Chercher les rendez-vous de Durand" → search"""

            response = self.client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
                temperature=0.3,
                max_tokens=200
            )
            
            return json.loads(response.choices[0].message.content)
            
        except Exception as e:
            logger.error(f"Erreur lors de l'extraction des détails: {e}")
            return {}
    
    def get_conversation_summary(self) -> str:
        """Retourne un résumé de la conversation actuelle"""
        if not self.conversation_history:
            return "Aucune conversation en cours."
        
        try:
            recent_history = self.conversation_history[-5:]  # 5 dernières interactions
            
            prompt = f"""Résumez cette conversation avec la secrétaire médicale virtuelle:

{json.dumps(recent_history, indent=2, ensure_ascii=False)}

Fournissez un résumé court et professionnel en français."""
            
            response = self.client.chat.completions.create(
                model="gpt-4o",  # the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
                messages=[{"role": "user", "content": prompt}],
                temperature=0.5,
                max_tokens=150
            )
            
            return response.choices[0].message.content.strip()
            
        except Exception as e:
            logger.error(f"Erreur lors du résumé de conversation: {e}")
            return "Résumé non disponible."
    
    def clear_conversation_history(self):
        """Efface l'historique de conversation"""
        self.conversation_history = []
        logger.info("Historique de conversation effacé")
    
    def _parse_command_fallback(self, transcript: str, context: Optional[Dict] = None) -> Dict[str, Any]:
        """
        Méthode de fallback pour analyser les commandes sans OpenAI
        """
        transcript_lower = transcript.lower()
        
        # Patterns de reconnaissance simple
        if any(word in transcript_lower for word in ["aujourd'hui", "aujourdhui", "jour"]):
            return {
                "action": "list_today",
                "parameters": {},
                "response": "Je vais chercher les rendez-vous d'aujourd'hui",
                "confidence": 0.8
            }
        
        elif any(word in transcript_lower for word in ["tous", "tout", "liste", "afficher"]):
            return {
                "action": "list_all", 
                "parameters": {},
                "response": "Je vais afficher tous les rendez-vous",
                "confidence": 0.7
            }
        
        elif any(word in transcript_lower for word in ["confirmer", "confirme"]):
            return {
                "action": "confirm_appointment",
                "parameters": self._extract_time_fallback(transcript),
                "response": "Je vais confirmer le rendez-vous",
                "confidence": 0.6
            }
        
        elif any(word in transcript_lower for word in ["chercher", "rechercher", "trouver"]):
            patient_name = self._extract_name_fallback(transcript)
            return {
                "action": "search_appointments",
                "parameters": {"patient_name": patient_name} if patient_name else {},
                "response": f"Je cherche les rendez-vous{' de ' + patient_name if patient_name else ''}",
                "confidence": 0.7
            }
        
        elif any(word in transcript_lower for word in ["disponible", "libre", "place"]):
            return {
                "action": "check_availability",
                "parameters": self._extract_date_fallback(transcript),
                "response": "Je vérifie les disponibilités",
                "confidence": 0.6
            }
        
        else:
            return {
                "action": "general_info",
                "parameters": {},
                "response": "Je n'ai pas bien compris votre demande. Pouvez-vous reformuler ?",
                "confidence": 0.3
            }
    
    def _extract_name_fallback(self, transcript: str) -> Optional[str]:
        """Extrait un nom de patient de la transcription"""
        # Patterns simples pour extraire des noms
        
        patterns = [
            r'(?:de|pour)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)',
            r'([A-Z][a-z]+\s+[A-Z][a-z]+)',
            r'(?:madame|monsieur|mme|mr)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)'
        ]
        
        for pattern in patterns:
            match = re.search(pattern, transcript, re.IGNORECASE)
            if match:
                return match.group(1).strip()
        
        return None
    
    def _extract_time_fallback(self, transcript: str) -> Dict[str, Any]:
        """Extrait une heure de la transcription"""
        
        time_pattern = r'(\d{1,2})\s*(?:h|:)\s*(\d{0,2})'
        match = re.search(time_pattern, transcript)
        
        if match:
            hour = match.group(1)
            minute = match.group(2) if match.group(2) else "00"
            return {"time": f"{hour}:{minute}"}
        
        return {}
    
    def _extract_date_fallback(self, transcript: str) -> Dict[str, Any]:
        """Extrait une date de la transcription"""
        transcript_lower = transcript.lower()
        
        if "demain" in transcript_lower:
            tomorrow = date.today() + timedelta(days=1)
            return {"date": tomorrow.strftime("%Y-%m-%d")}
        elif "aujourd'hui" in transcript_lower or "aujourdhui" in transcript_lower:
            return {"date": date.today().strftime("%Y-%m-%d")}
        elif any(day in transcript_lower for day in ["lundi", "mardi", "mercredi", "jeudi", "vendredi"]):
            # Logique simple pour les jours de la semaine
            return {"date": None}  # À implémenter plus tard
        
        return {}
    
    def _generate_response_fallback(self, action_result: Dict, ai_result: Dict) -> str:
        """Génère une réponse naturelle en mode fallback"""
        action = action_result.get("action", "")
        success = action_result.get("success", False)
        data = action_result.get("data", [])
        count = action_result.get("count", 0)
        
        if not success:
            return "Désolé, je n'ai pas pu traiter votre demande."
        
        if action == "list_today":
            if count == 0:
                return "Il n'y a aucun rendez-vous prévu aujourd'hui."
            elif count == 1:
                return "Il y a 1 rendez-vous aujourd'hui."
            else:
                return f"Il y a {count} rendez-vous aujourd'hui."
        
        elif action == "list_all":
            if count == 0:
                return "Il n'y a aucun rendez-vous dans le système."
            elif count == 1:
                return "Il y a 1 rendez-vous au total."
            else:
                return f"Il y a {count} rendez-vous au total."
        
        elif action == "search_appointments":
            if count == 0:
                return "Aucun rendez-vous trouvé pour cette recherche."
            elif count == 1:
                return "J'ai trouvé 1 rendez-vous correspondant."
            else:
                return f"J'ai trouvé {count} rendez-vous correspondants."
        
        elif action == "confirm_appointment":
            return "Le rendez-vous a été confirmé avec succès."
        
        elif action == "check_availability":
            return "J'ai vérifié les disponibilités."
        
        else:
            return "Votre demande a été traitée."