import { Component, OnInit } from '@angular/core';
import { Appointment, AppointmentService } from '../../services/appointment.service';

@Component({
  selector: 'app-appointment-list',
  templateUrl: './appointment-list.component.html',
  styleUrls: ['./appointment-list.component.css']
})

export class AppointmentListComponent implements OnInit {
  appointments: Appointment[] = [];
  loading = false;
  displayedColumns: string[] = ['patient', 'date', 'heure', 'motif', 'statut'];
  nom = '';
  prenom = '';
  telephone = '';

  constructor(private appointmentService: AppointmentService) { }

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

  searchAppointments() {
    this.loading = true;
    this.appointmentService.searchAppointments(this.nom, this.prenom, this.telephone).subscribe({
      next: (response) => {
        this.appointments = response.appointments;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur lors de la recherche des rendez-vous:', error);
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