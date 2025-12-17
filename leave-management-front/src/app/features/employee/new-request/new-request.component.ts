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
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { HttpEventType } from '@angular/common/http';
import { AttachmentService } from '../../../core/services/attachment.service';
import { LeaveBalanceService } from '../../../core/services/leave-balance.service';
import { LeaveRequestService } from '../../../core/services/leave-request.service';
import { LeaveBalance } from '../../../shared/models/leave-balance.model';
import { LeaveRequest, LeaveType, LEAVE_TYPE_LABELS } from '../../../shared/models/leave-request.model';

@Component({
  selector: 'app-new-request',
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
    MatIconModule,
    MatChipsModule,
    MatProgressBarModule
  ],
  templateUrl: './new-request.component.html',
  styleUrls: ['./new-request.component.css']
})
export class NewRequestComponent implements OnInit {
  requestForm!: FormGroup;
  loading = false;
  balance: LeaveBalance | null = null;
  calculatedDays = 0;
  minDate = new Date();
  
  // Mode édition
  isEditMode = false;
  requestId: string | null = null;
  originalRequest: LeaveRequest | null = null;

  leaveTypes: { value: LeaveType; label: string }[] = [
    { value: 'CP', label: LEAVE_TYPE_LABELS['CP'] },
    { value: 'RTT', label: LEAVE_TYPE_LABELS['RTT'] },
    { value: 'SANS_SOLDE', label: LEAVE_TYPE_LABELS['SANS_SOLDE'] },
    { value: 'EXCEPTIONNEL', label: LEAVE_TYPE_LABELS['EXCEPTIONNEL'] },
    { value: 'MALADIE', label: LEAVE_TYPE_LABELS['MALADIE'] }
  ];

  selectedFile: File | null = null;
  uploadProgress = 0;
  isUploading = false;
  attachmentRequired = false;
  existingAttachments: any[] = [];

  constructor(
    private fb: FormBuilder,
    private leaveRequestService: LeaveRequestService,
    private leaveBalanceService: LeaveBalanceService,
    private attachmentService: AttachmentService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    // Vérifier si mode édition via l'URL
    this.requestId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.requestId;

    this.requestForm = this.fb.group({
      type: ['CP', Validators.required],
      startDate: ['', [Validators.required, this.dateNotInPastValidator()]],
      endDate: ['', Validators.required],
      halfDayStart: [false],
      halfDayEnd: [false],
      reason: ['', [Validators.required, Validators.minLength(10)]]
    }, { validators: this.dateRangeValidator });

    this.loadBalance();

    this.requestForm.valueChanges.subscribe(() => {
      this.calculateDays();
      this.checkAttachmentRequirement();
    });

    this.checkAttachmentRequirement();

    // Charger la demande si mode édition
    if (this.isEditMode && this.requestId) {
      this.loadRequest();
    }
  }

  loadRequest(): void {
    this.loading = true;
    this.leaveRequestService.getRequestById(this.requestId!).subscribe({
      next: (request) => {
        this.originalRequest = request;

        // Vérifier que la demande peut être modifiée
        if (request.status !== 'EN_ATTENTE') {
          this.snackBar.open('❌ Seules les demandes en attente peuvent être modifiées', 'Fermer', {
            duration: 4000,
            panelClass: ['error-snackbar']
          });
          this.router.navigate(['/employee/my-requests']);
          return;
        }

        // Pré-remplir le formulaire
        this.requestForm.patchValue({
          type: request.type,
          startDate: new Date(request.startDate),
          endDate: new Date(request.endDate),
          halfDayStart: request.halfDayStart,
          halfDayEnd: request.halfDayEnd,
          reason: request.reason
        });

        // Charger les pièces jointes existantes
        if (request.id) {
          this.attachmentService.getAttachmentsByLeaveRequest(request.id).subscribe({
            next: (attachments) => {
              this.existingAttachments = attachments;
            },
            error: (err) => console.error('Error loading attachments:', err)
          });
        }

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

  getPageTitle(): string {
    return this.isEditMode ? 'Modifier la demande de congé' : 'Nouvelle demande de congé';
  }

  getPageIcon(): string {
    return this.isEditMode ? 'edit' : 'add_circle';
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const maxSize = 5 * 1024 * 1024; // 5MB
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png',
        'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

      if (file.size > maxSize) {
        this.snackBar.open('❌ Le fichier est trop volumineux (max 5MB)', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
        return;
      }

      if (!allowedTypes.includes(file.type)) {
        this.snackBar.open('❌ Format non autorisé. Utilisez : PDF, JPG, PNG, DOC, DOCX', 'Fermer', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
        return;
      }

      this.selectedFile = file;
    }
  }

  checkAttachmentRequirement(): void {
    const type = this.requestForm.get('type')?.value;
    this.attachmentRequired = type === 'MALADIE' || type === 'EXCEPTIONNEL';
  }

  dateNotInPastValidator() {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;

      const selectedDate = new Date(control.value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      selectedDate.setHours(0, 0, 0, 0);

      return selectedDate < today ? { dateInPast: true } : null;
    };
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

  loadBalance(): void {
    this.leaveBalanceService.getMyBalance().subscribe({
      next: (balance) => {
        this.balance = balance;
      },
      error: (error) => {
        console.error('Error loading balance:', error);
        this.snackBar.open('Erreur lors du chargement du solde', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  calculateDays(): void {
    const startDate = this.requestForm.get('startDate')?.value;
    const endDate = this.requestForm.get('endDate')?.value;

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (start <= end) {
        let days = 0;
        let current = new Date(start);

        while (current <= end) {
          const dayOfWeek = current.getDay();
          if (dayOfWeek !== 0 && dayOfWeek !== 6) {
            days++;
          }
          current.setDate(current.getDate() + 1);
        }

        if (this.requestForm.get('halfDayStart')?.value) {
          days -= 0.5;
        }
        if (this.requestForm.get('halfDayEnd')?.value) {
          days -= 0.5;
        }

        this.calculatedDays = Math.max(0, days);
      } else {
        this.calculatedDays = 0;
      }
    } else {
      this.calculatedDays = 0;
    }
  }

  getRemainingBalance(): number | null {
    if (!this.balance) return null;

    const type = this.requestForm.get('type')?.value;
    if (type === 'CP') {
      return this.balance.cpRemaining;
    } else if (type === 'RTT') {
      return this.balance.rttRemaining;
    }
    return null;
  }

  hasEnoughBalance(): boolean {
    const remaining = this.getRemainingBalance();
    if (remaining === null) return true;

    if (this.calculatedDays === 0) return true;
    return remaining >= this.calculatedDays;
  }

  getBalanceStatus(): { message: string; color: string; icon: string } {
    const remaining = this.getRemainingBalance();

    if (remaining === null) {
      return { message: 'Aucune vérification de solde', color: 'blue', icon: 'info' };
    }

    if (this.calculatedDays === 0) {
      return { message: 'Sélectionnez des dates', color: 'gray', icon: 'event' };
    }

    if (this.calculatedDays > remaining) {
      return {
        message: `Solde insuffisant (${this.calculatedDays} jours demandés, ${remaining} disponibles)`,
        color: 'red',
        icon: 'error'
      };
    }

    return {
      message: `Solde suffisant (${remaining - this.calculatedDays} jours restants après)`,
      color: 'green',
      icon: 'check_circle'
    };
  }

  onSubmit(): void {
    Object.keys(this.requestForm.controls).forEach(key => {
      this.requestForm.get(key)?.markAsTouched();
    });

    if (this.requestForm.invalid) {
      if (this.requestForm.hasError('invalidDateRange')) {
        this.snackBar.open('La date de fin doit être après la date de début', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      } else {
        this.snackBar.open('Veuillez corriger les erreurs du formulaire', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
      return;
    }

    // Vérifier pièce jointe obligatoire (seulement en création ou si changement de type)
    if (this.attachmentRequired && !this.selectedFile && this.existingAttachments.length === 0) {
      this.snackBar.open('❌ Une pièce jointe est obligatoire pour ce type de congé', 'Fermer', {
        duration: 4000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    if (!this.hasEnoughBalance()) {
      this.snackBar.open('Solde insuffisant pour ce type de congé', 'Fermer', {
        duration: 4000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.loading = true;

    const request: LeaveRequest = {
      type: this.requestForm.value.type,
      startDate: this.formatDate(this.requestForm.value.startDate),
      endDate: this.formatDate(this.requestForm.value.endDate),
      halfDayStart: this.requestForm.value.halfDayStart,
      halfDayEnd: this.requestForm.value.halfDayEnd,
      reason: this.requestForm.value.reason
    };

    if (this.isEditMode && this.requestId) {
      // Mode modification
      this.leaveRequestService.updateRequest(this.requestId, request).subscribe({
        next: (response) => {
          if (this.selectedFile && response.id) {
            this.uploadFile(response.id, true);
          } else {
            this.loading = false;
            this.snackBar.open('✅ Demande modifiée avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/employee/my-requests']);
          }
        },
        error: (error) => {
          this.loading = false;
          const message = error.error?.message || 'Erreur lors de la modification';
          this.snackBar.open('❌ ' + message, 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    } else {
      // Mode création
      this.leaveRequestService.createRequest(request).subscribe({
        next: (response) => {
          if (this.selectedFile && response.id) {
            this.uploadFile(response.id, false);
          } else {
            this.loading = false;
            this.snackBar.open('✅ Demande créée avec succès !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.router.navigate(['/employee/my-requests']);
          }
        },
        error: (error) => {
          this.loading = false;
          console.error('Error creating request:', error);
          const message = error.error?.message || 'Erreur lors de la création de la demande';
          this.snackBar.open('❌ ' + message, 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  uploadFile(leaveRequestId: string, isEdit: boolean): void {
    if (!this.selectedFile) return;

    this.isUploading = true;

    this.attachmentService.uploadFile(leaveRequestId, this.selectedFile).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.uploadProgress = Math.round((100 * event.loaded) / event.total);
        } else if (event.type === HttpEventType.Response) {
          this.isUploading = false;
          this.loading = false;
          const action = isEdit ? 'modifiée' : 'créée';
          this.snackBar.open(`✅ Demande ${action} et pièce jointe enregistrée !`, 'Fermer', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.router.navigate(['/employee/my-requests']);
        }
      },
      error: (error) => {
        this.isUploading = false;
        this.loading = false;
        this.snackBar.open('❌ Erreur lors de l\'upload du fichier', 'Fermer', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  removeFile(): void {
    this.selectedFile = null;
    this.uploadProgress = 0;
  }

  deleteExistingAttachment(attachmentId: string): void {
    if (confirm('Voulez-vous vraiment supprimer cette pièce jointe ?')) {
      this.attachmentService.deleteAttachment(attachmentId).subscribe({
        next: () => {
          this.existingAttachments = this.existingAttachments.filter(a => a.id !== attachmentId);
          this.snackBar.open('✅ Pièce jointe supprimée', 'Fermer', {
            duration: 2000,
            panelClass: ['success-snackbar']
          });
        },
        error: (error) => {
          this.snackBar.open('❌ Erreur lors de la suppression', 'Fermer', {
            duration: 3000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  getFileIcon(fileType: string): string {
    if (fileType.includes('pdf')) return 'picture_as_pdf';
    if (fileType.includes('image')) return 'image';
    if (fileType.includes('word') || fileType.includes('document')) return 'description';
    return 'attach_file';
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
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