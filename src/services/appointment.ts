import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AppointmentData {
  id: number;
  patient_nom: string;
  patient_prenom: string;
  patient_telephone: string;
  date_rdv: string;
  heure_rdv: string;
  motif: string;
  statut: string;
  created_at?: string;
}

export interface AppointmentResponse {
  appointments: AppointmentData[];
  total: number;
}

export interface CreateAppointmentRequest {
  patient_nom: string;
  patient_prenom: string;
  patient_telephone?: string;
  patient_email?: string;
  date_rdv: string;
  heure_rdv: string;
  motif?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private readonly apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getAppointments(): Observable<AppointmentResponse> {
    return this.http.get<AppointmentResponse>(`${this.apiUrl}/appointments`);
  }

  createAppointment(appointment: CreateAppointmentRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/appointments`, appointment);
  }

  searchAppointments(query: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/appointments/search`, { query });
  }

  processVoiceCommand(transcript: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/voice/process`, { transcript });
  }
}
