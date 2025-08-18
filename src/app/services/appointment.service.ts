import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Appointment {
  id: number;
  patient_nom: string;
  patient_prenom: string;
  date_rdv: string;
  heure_rdv: string;
  motif: string;
  statut: string;
}

export interface VoiceResponse {
  success: boolean;
  action_result: {
    action: string;
    data: Appointment[];
    count: number;
    message: string;
    success: boolean;
  };
  ai_interpretation: {
    action: string;
    confidence: number;
    response: string;
  };
  response_text: string;
  original_transcript: string;
}

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private apiUrl = '/api';

  constructor(private http: HttpClient) {}

  getAppointments(): Observable<{appointments: Appointment[], total: number}> {
    return this.http.get<{appointments: Appointment[], total: number}>(`${this.apiUrl}/appointments`);
  }

  processVoiceCommand(transcript: string): Observable<VoiceResponse> {
    return this.http.post<VoiceResponse>(`${this.apiUrl}/voice/process`, {
      transcript: transcript
    });
  }

  // Recherche POST par nom, prénom ou téléphone
  searchAppointments(nom: string, prenom: string, telephone: string): Observable<{appointments: Appointment[], total: number}> {
    return this.http.post<{appointments: Appointment[], total: number}>(`${this.apiUrl}/appointments/search`, { nom, prenom, telephone });
  }

  // Récupérer le calendrier interactif (noms par jour hors dimanche)
  getCalendarAppointments(): Observable<{[date: string]: string[]}> {
    return this.http.get<{[date: string]: string[]}>(`${this.apiUrl}/appointments/calendar`);
  }
}