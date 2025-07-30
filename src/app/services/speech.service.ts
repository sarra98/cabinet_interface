import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

declare var webkitSpeechRecognition: any;
declare var SpeechRecognition: any;

@Injectable({
  providedIn: 'root'
})
export class SpeechService {
  private recognition: any;
  private isListening = false;
  private speechSynthesis: SpeechSynthesis;
  
  // Observables for components to subscribe to
  private listeningSubject = new BehaviorSubject<boolean>(false);
  private transcriptSubject = new BehaviorSubject<string>('');
  private errorSubject = new BehaviorSubject<string>('');

  public isListening$ = this.listeningSubject.asObservable();
  public transcript$ = this.transcriptSubject.asObservable();
  public error$ = this.errorSubject.asObservable();

  constructor() {
    this.speechSynthesis = window.speechSynthesis;
    this.initializeSpeechRecognition();
  }

  /**
   * Initialize speech recognition
   */
  private initializeSpeechRecognition() {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.setupRecognitionSettings();
        this.setupRecognitionEventHandlers();
      } else {
        console.warn('Speech recognition not supported in this browser');
        this.errorSubject.next('Reconnaissance vocale non supportée dans ce navigateur');
      }
    }
  }

  /**
   * Setup recognition settings
   */
  private setupRecognitionSettings() {
    if (this.recognition) {
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'fr-FR';
      this.recognition.maxAlternatives = 1;
    }
  }

  /**
   * Setup event handlers for speech recognition
   */
  private setupRecognitionEventHandlers() {
    if (!this.recognition) return;

    this.recognition.onstart = () => {
      this.isListening = true;
      this.listeningSubject.next(true);
      this.errorSubject.next('');
      console.log('Speech recognition started');
    };

    this.recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      const fullTranscript = finalTranscript || interimTranscript;
      this.transcriptSubject.next(fullTranscript);
      
      if (finalTranscript) {
        this.processVoiceCommand(finalTranscript);
      }
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      let errorMessage = 'Erreur de reconnaissance vocale';
      
      switch (event.error) {
        case 'no-speech':
          errorMessage = 'Aucune parole détectée';
          break;
        case 'audio-capture':
          errorMessage = 'Microphone non accessible';
          break;
        case 'not-allowed':
          errorMessage = 'Permission microphone refusée';
          break;
        case 'network':
          errorMessage = 'Erreur réseau';
          break;
      }
      
      this.errorSubject.next(errorMessage);
      this.stopListening();
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this.listeningSubject.next(false);
      console.log('Speech recognition ended');
    };
  }

  /**
   * Initialize the service
   */
  initialize() {
    if (!this.recognition) {
      this.initializeSpeechRecognition();
    }
  }

  /**
   * Start listening for speech
   */
  startListening() {
    if (this.recognition && !this.isListening) {
      try {
        this.recognition.start();
        this.speak('Je vous écoute');
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        this.errorSubject.next('Impossible de démarrer la reconnaissance vocale');
      }
    }
  }

  /**
   * Stop listening for speech
   */
  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.speak('Écoute terminée');
    }
  }

  /**
   * Speak text using speech synthesis
   */
  speak(text: string, lang: string = 'fr-FR') {
    if (this.speechSynthesis) {
      // Cancel any ongoing speech
      this.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;

      // Get French voice if available
      const voices = this.speechSynthesis.getVoices();
      const frenchVoice = voices.find(voice => voice.lang.startsWith('fr'));
      if (frenchVoice) {
        utterance.voice = frenchVoice;
      }

      this.speechSynthesis.speak(utterance);
    }
  }

  /**
   * Process voice commands
   */
  private processVoiceCommand(command: string) {
    const lowerCommand = command.toLowerCase().trim();
    console.log('Processing voice command:', lowerCommand);

    // Basic command processing
    if (lowerCommand.includes('rendez-vous') || lowerCommand.includes('rendez vous')) {
      this.handleAppointmentCommand(lowerCommand);
    } else if (lowerCommand.includes('aujourd\'hui') || lowerCommand.includes('aujourd hui')) {
      this.handleTodayCommand();
    } else if (lowerCommand.includes('chercher') || lowerCommand.includes('rechercher')) {
      this.handleSearchCommand(lowerCommand);
    } else if (lowerCommand.includes('confirmer') || lowerCommand.includes('vérifier')) {
      this.handleConfirmCommand(lowerCommand);
    } else {
      this.speak('Je n\'ai pas compris votre demande. Pouvez-vous répéter?');
    }
  }

  /**
   * Handle appointment-related commands
   */
  private handleAppointmentCommand(command: string) {
    this.speak('Recherche des rendez-vous en cours...');
    // Emit event for components to handle
    window.dispatchEvent(new CustomEvent('voice-appointment-search', { 
      detail: { command } 
    }));
  }

  /**
   * Handle today's appointments command
   */
  private handleTodayCommand() {
    this.speak('Affichage des rendez-vous d\'aujourd\'hui');
    window.dispatchEvent(new CustomEvent('voice-today-appointments'));
  }

  /**
   * Handle search commands
   */
  private handleSearchCommand(command: string) {
    const searchTerm = command.replace(/chercher|rechercher/g, '').trim();
    if (searchTerm) {
      this.speak(`Recherche de ${searchTerm}`);
      window.dispatchEvent(new CustomEvent('voice-search', { 
        detail: { query: searchTerm } 
      }));
    }
  }

  /**
   * Handle confirmation commands
   */
  private handleConfirmCommand(command: string) {
    this.speak('Confirmation en cours...');
    window.dispatchEvent(new CustomEvent('voice-confirm', { 
      detail: { command } 
    }));
  }

  /**
   * Check if speech recognition is supported
   */
  isSupported(): boolean {
    return !!this.recognition;
  }

  /**
   * Get available voices
   */
  getVoices(): SpeechSynthesisVoice[] {
    return this.speechSynthesis.getVoices();
  }
}
