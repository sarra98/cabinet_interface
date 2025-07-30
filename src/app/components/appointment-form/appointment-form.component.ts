import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-appointment-form',
  templateUrl: './appointment-form.component.html',
  styleUrls: ['./appointment-form.component.css']
})
export class AppointmentFormComponent {
  appointmentForm: FormGroup;
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';
  private apiUrl = 'http://172.31.93.2:8000/api';

  constructor(
    private formBuilder: FormBuilder,
    private http: HttpClient
  ) {
    this.appointmentForm = this.formBuilder.group({
      patient_nom: ['', [Validators.required, Validators.minLength(2)]],
      patient_prenom: ['', [Validators.required, Validators.minLength(2)]],
      patient_telephone: ['', [Validators.pattern(/^[0-9\s\-\+\(\)]+$/)]],
      patient_email: ['', [Validators.email]],
      date_rdv: ['', [Validators.required]],
      heure_rdv: ['', [Validators.required]],
      motif: ['', [Validators.required, Validators.minLength(5)]]
    });
  }

  onSubmit() {
    if (this.appointmentForm.valid) {
      this.isSubmitting = true;
      this.successMessage = '';
      this.errorMessage = '';

      const formData = this.appointmentForm.value;
      
      this.http.post(`${this.apiUrl}/appointments`, formData).subscribe({
        next: (response: any) => {
          this.successMessage = `Rendez-vous créé avec succès (ID: ${response.appointment_id})`;
          this.appointmentForm.reset();
          this.isSubmitting = false;
          
          // Déclencher un événement pour rafraîchir la liste
          setTimeout(() => {
            window.location.reload();
          }, 2000);
        },
        error: (error) => {
          console.error('Erreur lors de la création:', error);
          this.errorMessage = 'Erreur lors de la création du rendez-vous. Veuillez réessayer.';
          this.isSubmitting = false;
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched() {
    Object.keys(this.appointmentForm.controls).forEach(key => {
      const control = this.appointmentForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.appointmentForm.get(fieldName);
    if (field?.touched && field?.errors) {
      if (field.errors['required']) return `${fieldName} est requis`;
      if (field.errors['minlength']) return `${fieldName} trop court`;
      if (field.errors['email']) return 'Email invalide';
      if (field.errors['pattern']) return 'Format invalide';
    }
    return '';
  }

  // Générer les créneaux horaires
  getTimeSlots(): string[] {
    const slots = [];
    for (let hour = 8; hour <= 18; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(timeStr);
      }
    }
    return slots;
  }

  // Date minimum (aujourd'hui)
  getMinDate(): string {
    return new Date().toISOString().split('T')[0];
  }
}