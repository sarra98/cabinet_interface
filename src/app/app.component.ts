import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Appointment {
  id: number;
  patient_nom: string;
  patient_prenom: string;
  date_rdv: string;
  heure_rdv: string;
  motif: string;
  statut: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  standalone: false
})
export class AppComponent implements OnInit {
  title = 'Secrétaire Médicale Virtuelle';
  isListening = false;
  transcript = '';
  aiResponse = '';
  loading = false;
  appointments: Appointment[] = [];
  private recognition: any;
  private apiUrl = 'http://172.31.93.2:8000/api';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.initSpeechRecognition();
    this.loadAppointments();
  }

  initSpeechRecognition() {
    if ('webkitSpeechRecognition' in window) {
      this.recognition = new (window as any).webkitSpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = 'fr-FR';

      this.recognition.onresult = (event: any) => {
        this.transcript = event.results[0][0].transcript;
        console.log('Transcript:', this.transcript);
        this.processVoiceCommand(this.transcript);
      };

      this.recognition.onend = () => {
        this.isListening = false;
      };
    }
  }

  toggleListening() {
    if (this.isListening) {
      this.recognition?.stop();
    } else {
      this.transcript = '';
      this.aiResponse = '';
      this.recognition?.start();
    }
    this.isListening = !this.isListening;
  }

  processVoiceCommand(transcript: string) {
    this.http.post<any>(`${this.apiUrl}/voice/process`, { transcript }).subscribe({
      next: (response) => {
        this.aiResponse = response.response_text;
        if (response.action_result?.action === 'list_today' || response.action_result?.action === 'list_all') {
          this.loadAppointments();
        }
      },
      error: (error) => {
        console.error('Erreur commande vocale:', error);
        this.aiResponse = 'Erreur lors du traitement de la commande.';
      }
    });
  }

  loadAppointments() {
    this.loading = true;
    this.http.get<{appointments: Appointment[], total: number}>(`${this.apiUrl}/appointments`).subscribe({
      next: (response) => {
        this.appointments = response.appointments;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement rendez-vous:', error);
        this.loading = false;
      }
    });
  }
}