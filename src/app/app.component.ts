import { Component, OnInit, AfterViewInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Appointment {
  id: number;
  patient_nom: string;
  patient_prenom: string;
  patient_telephone?: string;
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
export class AppComponent implements OnInit, AfterViewInit {
  title = 'Secrétaire Médicale Virtuelle';
  isListening = false;
  transcript = '';
  transcription = '';
  aiResponse = '';
  loading = false;
  appointments: Appointment[] = [];
  filteredAppointments: Appointment[] = [];
  todayAppointments: Appointment[] = [];
  searchTerm = '';
  currentTime = new Date();
  visualMode = false;
  displayedColumns: string[] = ['date', 'time', 'patient', 'reason', 'status'];
  private recognition: any;
  private apiUrl = '/api';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.initSpeechRecognition();
    // Ne pas charger automatiquement les rendez-vous
    // this.loadAppointments();
  }

  initSpeechRecognition() {
    if ('webkitSpeechRecognition' in window) {
      this.recognition = new (window as any).webkitSpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = 'fr-FR';

      this.recognition.onresult = (event: any) => {
        this.transcript = event.results[0][0].transcript;
        this.transcription = this.transcript;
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
        // Ne pas afficher automatiquement tous les rendez-vous
        this.filteredAppointments = [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement rendez-vous:', error);
        this.loading = false;
      }
    });
  }

  ngAfterViewInit() {
    // Mettre à jour l'heure toutes les secondes
    setInterval(() => {
      this.currentTime = new Date();
    }, 1000);
  }

  filterAppointments() {
    if (!this.searchTerm.trim()) {
      // Si pas de recherche, ne rien afficher
      this.filteredAppointments = [];
    } else {
      // Charger les données si pas encore fait
      if (this.appointments.length === 0) {
        this.loadAppointments();
      }
      
      const term = this.searchTerm.toLowerCase();
      this.filteredAppointments = this.appointments.filter(appointment =>
        appointment.patient_nom.toLowerCase().includes(term) ||
        appointment.patient_prenom.toLowerCase().includes(term) ||
        appointment.patient_telephone?.toLowerCase().includes(term) ||
        appointment.motif.toLowerCase().includes(term)
      );
    }
  }



  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'planifié': return 'primary';
      case 'confirmé': return 'accent';
      case 'en_cours': return 'warn';
      case 'terminé': return '';
      case 'annulé': return 'warn';
      default: return '';
    }
  }

  showAppointmentsVisual() {
    this.visualMode = !this.visualMode;
    if (this.visualMode) {
      this.loadTodayAppointments();
    }
  }

  loadTodayAppointments() {
    this.loading = true;
    this.visualMode = true;
    
    this.http.get<{appointments: Appointment[], total: number}>(`${this.apiUrl}/appointments`).subscribe({
      next: (response) => {
        // Filtrer les rendez-vous d'aujourd'hui
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0]; // Format YYYY-MM-DD
        
        this.todayAppointments = response.appointments.filter(appointment => {
          const appointmentDate = new Date(appointment.date_rdv).toISOString().split('T')[0];
          return appointmentDate === todayStr;
        });
        
        // Mettre à jour les tableaux principaux aussi
        this.appointments = response.appointments;
        this.filteredAppointments = this.todayAppointments;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement rendez-vous:', error);
        this.loading = false;
      }
    });
  }

}