import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

import { LeaveRequestService } from '../../../core/services/leave-request.service';
import { LeaveRequest, LeaveType, LEAVE_TYPE_LABELS } from '../../../shared/models/leave-request.model';

@Component({
  selector: 'app-edit-request',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCheckboxModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatIconModule
  ],
  templateUrl: './edit-request.component.html',
  styleUrls: ['./edit-request.component.css']
})
export class EditRequestComponent implements OnInit {
  requestForm!: FormGroup;
  loading = false;
  requestId: string | null = null;
  originalRequest: LeaveRequest | null = null;
  minDate = new Date();

  leaveTypes: { value: LeaveType; label: string }[] = [
    { value: 'CP', label: LEAVE_TYPE_LABELS['CP'] },
    { value: 'RTT', label: LEAVE_TYPE_LABELS['RTT'] },
    { value: 'SANS_SOLDE', label: LEAVE_TYPE_LABELS['SANS_SOLDE'] },
    { value: 'EXCEPTIONNEL', label: LEAVE_TYPE_LABELS['EXCEPTIONNEL'] },
    { value: 'MALADIE', label: LEAVE_TYPE_LABELS['MALADIE'] }
  ];

  leaveTypeLabels = LEAVE_TYPE_LABELS;

  constructor(
    private fb: FormBuilder,
    private leaveRequestService: LeaveRequestService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.requestId = this.route.snapshot.paramMap.get('id');
    
    this.requestForm = this.fb.group({
      type: ['', Validators.required],
      startDate: ['', [Validators.required]],
      endDate: ['', Validators.required],
      halfDayStart: [false],
      halfDayEnd: [false],
      reason: ['', [Validators.required, Validators.minLength(10)]]
    }, { validators: this.dateRangeValidator });

    if (this.requestId) {
      this.loadRequest();
    }
  }

  dateRangeValidator(group: AbstractControl): ValidationErrors | null {
    const startDate = group.get('startDate')?.value;
    const endDate = group.get('endDate')?.value;

    if (!startDate || !endDate) {
      return null;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    return end < start ? { invalidDateRange: true } : null;
  }

  loadRequest(): void {
    this.loading = true;
    this.leaveRequestService.getRequestById(this.requestId!).subscribe({
      next: (request) => {
        this.originalRequest = request;
        
        if (request.status !== 'EN_ATTENTE') {
          this.snackBar.open('❌ Seules les demandes en attente peuvent être modifiées', 'Fermer', {
            duration: 4000,
            panelClass: ['error-snackbar']
          });
          this.router.navigate(['/employee/my-requests']);
          return;
        }

        this.requestForm.patchValue({
          type: request.type,
          startDate: new Date(request.startDate),
          endDate: new Date(request.endDate),
          halfDayStart: request.halfDayStart,
          halfDayEnd: request.halfDayEnd,
          reason: request.reason
        });
        
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        console.error('Error loading request:', error);
        this.snackBar.open('❌ Erreur lors du chargement', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
        this.router.navigate(['/employee/my-requests']);
      }
    });
  }

  onSubmit(): void {
    if (this.requestForm.invalid) {
      this.snackBar.open('Veuillez corriger les erreurs du formulaire', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.loading = true;

    const updatedRequest: LeaveRequest = {
      ...this.originalRequest,
      type: this.requestForm.value.type,
      startDate: this.formatDate(this.requestForm.value.startDate),
      endDate: this.formatDate(this.requestForm.value.endDate),
      halfDayStart: this.requestForm.value.halfDayStart,
      halfDayEnd: this.requestForm.value.halfDayEnd,
      reason: this.requestForm.value.reason
    };

    this.leaveRequestService.updateRequest(this.requestId!, updatedRequest).subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open('✅ Demande modifiée avec succès !', 'Fermer', {
          duration: 3000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['success-snackbar']
        });
        this.router.navigate(['/employee/my-requests']);
      },
      error: (error) => {
        this.loading = false;
        const message = error.error?.message || 'Erreur lors de la modification';
        this.snackBar.open('❌ ' + message, 'Fermer', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  private formatDate(date: Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  cancel(): void {
    this.router.navigate(['/employee/my-requests']);
  }
}