import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface AIVoiceResponse {
  original_transcript: string;
  ai_interpretation: {
    action: string;
    parameters: any;
    response: string;
    confidence: number;
  };
  action_result: {
    action: string;
    success: boolean;
    message: string;
    data: any[];
    count?: number;
  };
  response_text: string;
  success: boolean;
}

export interface AppointmentDetails {
  transcript: string;
  extracted_details: {
    patient_nom: string;
    patient_prenom: string;
    date: string;
    heure: string;
    motif: string;
    telephone: string;
    action_type: string;
  };
  success: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AIVoiceService {
  private apiUrl = 'http://localhost:8000/api';
  
  // Observables pour l'état du service IA
  private isProcessingSubject = new BehaviorSubject<boolean>(false);
  private lastResponseSubject = new BehaviorSubject<AIVoiceResponse | null>(null);
  private conversationHistorySubject = new BehaviorSubject<AIVoiceResponse[]>([]);

  public isProcessing$ = this.isProcessingSubject.asObservable();
  public lastResponse$ = this.lastResponseSubject.asObservable();
  public conversationHistory$ = this.conversationHistorySubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Traite une commande vocale avec l'IA
   */
  processVoiceCommand(transcript: string): Observable<AIVoiceResponse> {
    this.isProcessingSubject.next(true);
    
    return this.http.post<AIVoiceResponse>(`${this.apiUrl}/voice/process`, {
      transcript: transcript
    }).pipe(
      map(response => {
        this.isProcessingSubject.next(false);
        this.lastResponseSubject.next(response);
        
        // Ajouter à l'historique
        const currentHistory = this.conversationHistorySubject.value;
        this.conversationHistorySubject.next([...currentHistory, response]);
        
        return response;
      }),
      catchError(error => {
        console.error('Erreur lors du traitement de la commande vocale:', error);
        this.isProcessingSubject.next(false);
        
        const errorResponse: AIVoiceResponse = {
          original_transcript: transcript,
          ai_interpretation: {
            action: 'error',
            parameters: {},
            response: 'Erreur de traitement',
            confidence: 0
          },
          action_result: {
            action: 'error',
            success: false,
            message: 'Erreur lors du traitement de la commande',
            data: []
          },
          response_text: 'Désolé, je n\'ai pas pu traiter votre demande.',
          success: false
        };
        
        this.lastResponseSubject.next(errorResponse);
        throw error;
      })
    );
  }

  /**
   * Extrait les détails d'un rendez-vous depuis une commande vocale
   */
  extractAppointmentDetails(transcript: string): Observable<AppointmentDetails> {
    return this.http.post<AppointmentDetails>(`${this.apiUrl}/voice/extract-details`, {
      transcript: transcript
    }).pipe(
      catchError(error => {
        console.error('Erreur lors de l\'extraction des détails:', error);
        throw error;
      })
    );
  }

  /**
   * Obtient l'historique de conversation
   */
  getConversationHistory(): AIVoiceResponse[] {
    return this.conversationHistorySubject.value;
  }

  /**
   * Efface l'historique de conversation
   */
  clearConversationHistory(): void {
    this.conversationHistorySubject.next([]);
  }

  /**
   * Vérifie si l'IA est en cours de traitement
   */
  isProcessing(): boolean {
    return this.isProcessingSubject.value;
  }

  /**
   * Obtient la dernière réponse de l'IA
   */
  getLastResponse(): AIVoiceResponse | null {
    return this.lastResponseSubject.value;
  }

  /**
   * Génère des suggestions de commandes vocales basées sur le contexte
   */
  generateVoiceSuggestions(context?: any): string[] {
    const baseSuggestions = [
      "Quels sont les rendez-vous d'aujourd'hui ?",
      "Est-ce que Marie Dupont a un rendez-vous demain ?",
      "Confirmer le rendez-vous de 14 heures",
      "Y a-t-il de la place vendredi matin ?",
      "Rechercher les rendez-vous de Durand",
      "Combien de rendez-vous avons-nous cette semaine ?",
      "Afficher tous les rendez-vous",
      "Qui a rendez-vous à 15h30 ?"
    ];

    // Ajouter des suggestions contextuelles si nécessaire
    if (context?.currentDate) {
      baseSuggestions.push(
        `Quels rendez-vous avons-nous le ${context.currentDate} ?`
      );
    }

    return baseSuggestions;
  }

  /**
   * Analyse la confiance de l'IA dans l'interprétation
   */
  getConfidenceLevel(confidence: number): string {
    if (confidence >= 0.9) return 'Très élevée';
    if (confidence >= 0.7) return 'Élevée';
    if (confidence >= 0.5) return 'Moyenne';
    if (confidence >= 0.3) return 'Faible';
    return 'Très faible';
  }

  /**
   * Obtient une couleur pour afficher le niveau de confiance
   */
  getConfidenceColor(confidence: number): string {
    if (confidence >= 0.9) return '#4caf50';  // Vert
    if (confidence >= 0.7) return '#8bc34a';  // Vert clair
    if (confidence >= 0.5) return '#ffeb3b';  // Jaune
    if (confidence >= 0.3) return '#ff9800';  // Orange
    return '#f44336';  // Rouge
  }

  /**
   * Formate la réponse de l'IA pour l'affichage
   */
  formatAIResponse(response: AIVoiceResponse): string {
    if (!response.success) {
      return response.response_text;
    }

    const interpretation = response.ai_interpretation;
    const result = response.action_result;

    let formatted = `Action: ${interpretation.action}\n`;
    formatted += `Confiance: ${this.getConfidenceLevel(interpretation.confidence)}\n`;
    
    if (result.success && result.data.length > 0) {
      formatted += `Résultats: ${result.count || result.data.length} élément(s) trouvé(s)\n`;
    }
    
    formatted += `Réponse: ${response.response_text}`;
    
    return formatted;
  }

  /**
   * Valide si une commande vocale peut être traitée
   */
  validateVoiceCommand(transcript: string): boolean {
    if (!transcript || transcript.trim().length < 3) {
      return false;
    }

    // Vérifier si c'est une commande médicale potentielle
    const medicalKeywords = [
      'rendez-vous', 'patient', 'docteur', 'médecin', 'consultation',
      'rdv', 'aujourd\'hui', 'demain', 'confirmer', 'annuler', 
      'chercher', 'rechercher', 'disponible', 'libre'
    ];

    const lowerTranscript = transcript.toLowerCase();
    return medicalKeywords.some(keyword => lowerTranscript.includes(keyword));
  }

  /**
   * Obtient des statistiques sur l'utilisation de l'IA
   */
  getUsageStatistics(): any {
    const history = this.conversationHistorySubject.value;
    
    if (history.length === 0) {
      return {
        totalCommands: 0,
        successRate: 0,
        averageConfidence: 0,
        mostUsedActions: []
      };
    }

    const successfulCommands = history.filter(r => r.success).length;
    const totalConfidence = history.reduce((sum, r) => sum + r.ai_interpretation.confidence, 0);
    
    // Compter les actions les plus utilisées
    const actionCounts: { [key: string]: number } = {};
    history.forEach(r => {
      const action = r.ai_interpretation.action;
      actionCounts[action] = (actionCounts[action] || 0) + 1;
    });

    const mostUsedActions = Object.entries(actionCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([action, count]) => ({ action, count }));

    return {
      totalCommands: history.length,
      successRate: (successfulCommands / history.length) * 100,
      averageConfidence: totalConfidence / history.length,
      mostUsedActions
    };
  }
}