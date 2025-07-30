import { Component, OnInit } from '@angular/core';
import { AppointmentService } from '../../services/appointment.service';

@Component({
  selector: 'app-voice-interface',
  templateUrl: './voice-interface.component.html',
  styleUrls: ['./voice-interface.component.css']
})
export class VoiceInterfaceComponent implements OnInit {
  isListening = false;
  transcript = '';
  aiResponse = '';
  recognition: any;

  constructor(private appointmentService: AppointmentService) {}

  ngOnInit() {
    this.initSpeechRecognition();
  }

  initSpeechRecognition() {
    if ('webkitSpeechRecognition' in window) {
      this.recognition = new (window as any).webkitSpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = 'fr-FR';

      this.recognition.onresult = (event: any) => {
        this.transcript = event.results[0][0].transcript;
        this.processCommand(this.transcript);
      };

      this.recognition.onend = () => {
        this.isListening = false;
      };
    }
  }

  toggleListening() {
    if (this.isListening) {
      this.recognition?.stop();
      this.isListening = false;
    } else {
      this.transcript = '';
      this.aiResponse = '';
      this.recognition?.start();
      this.isListening = true;
    }
  }

  processCommand(transcript: string) {
    this.appointmentService.processVoiceCommand(transcript).subscribe({
      next: (response) => {
        this.aiResponse = response.response_text;
      },
      error: (error) => {
        console.error('Erreur lors du traitement de la commande:', error);
        this.aiResponse = 'Désolé, je n\'ai pas pu traiter votre commande.';
      }
    });
  }
}