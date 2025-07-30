import { Component, OnInit } from '@angular/core';
import { AppointmentService, AppointmentData } from '../../../services/appointment';

@Component({
  selector: 'app-appointment-list',
  templateUrl: './appointment-list.component.html',
  styleUrls: ['./appointment-list.component.css']
})
export class AppointmentListComponent implements OnInit {
  appointments: AppointmentData[] = [];
  loading = false;
  displayedColumns: string[] = ['patient', 'date', 'heure', 'motif', 'statut'];

  constructor(private appointmentService: AppointmentService) {}

  ngOnInit() {
    this.loadAppointments();
  }

  loadAppointments() {
    this.loading = true;
    this.appointmentService.getAppointments().subscribe({
      next: (response) => {
        this.appointments = response.appointments;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des rendez-vous:', error);
        this.loading = false;
      }
    });
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'confirmé': return 'primary';
      case 'planifié': return 'accent';
      case 'annulé': return 'warn';
      default: return '';
    }
  }
}