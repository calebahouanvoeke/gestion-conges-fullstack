import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { AttachmentService } from '../../../core/services/attachment.service';
import { LeaveRequestService } from '../../../core/services/leave-request.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LeaveRequest, LEAVE_TYPE_LABELS, LEAVE_STATUS_LABELS } from '../../../shared/models/leave-request.model';

@Component({
  selector: 'app-my-requests',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatTabsModule
  ],
  templateUrl: './my-requests.component.html',
  styleUrls: ['./my-requests.component.css']
})
export class MyRequestsComponent implements OnInit {
  allRequests: LeaveRequest[] = [];
  pendingRequests: LeaveRequest[] = [];
  approvedRequests: LeaveRequest[] = [];
  rejectedRequests: LeaveRequest[] = [];
  loading = true;

  leaveTypeLabels = LEAVE_TYPE_LABELS;
  leaveStatusLabels = LEAVE_STATUS_LABELS;

  displayedColumns: string[] = ['type', 'dates', 'days', 'status', 'actions'];

  constructor(
    private leaveRequestService: LeaveRequestService,
    private router: Router,
    private dialog: MatDialog,
    private attachmentService: AttachmentService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {
    this.loading = true;
    this.leaveRequestService.getMyRequests().subscribe({
      next: (requests) => {
        this.allRequests = requests;
        this.pendingRequests = requests.filter(r => r.status === 'EN_ATTENTE');
        this.approvedRequests = requests.filter(r => r.status === 'VALIDEE');
        this.rejectedRequests = requests.filter(r => r.status === 'REJETEE');
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading requests:', error);
        this.loading = false;
        this.snackBar.open('Erreur lors du chargement des demandes', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'EN_ATTENTE': 'status-pending',
      'VALIDEE': 'status-approved',
      'REJETEE': 'status-rejected',
      'ANNULEE': 'status-cancelled'
    };
    return classes[status] || '';
  }

  canCancel(request: LeaveRequest): boolean {
    return request.status === 'EN_ATTENTE';
  }

  canEdit(request: LeaveRequest): boolean {
    return request.status === 'EN_ATTENTE';
  }

  editRequest(request: LeaveRequest): void {
    this.router.navigate(['/employee/edit-request', request.id]);
  }

  cancelRequest(request: LeaveRequest): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      data: {
        title: 'Annuler la demande de congé',
        message: `Êtes-vous sûr de vouloir annuler cette demande de ${request.totalDays} jour(s) du ${new Date(request.startDate).toLocaleDateString('fr-FR')} au ${new Date(request.endDate).toLocaleDateString('fr-FR')} ?`,
        confirmText: 'Oui, annuler',
        cancelText: 'Non, conserver',
        type: 'warning'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.leaveRequestService.cancelRequest(request.id!).subscribe({
          next: () => {
            this.snackBar.open('✅ Demande annulée avec succès', 'Fermer', {
              duration: 3000,
              horizontalPosition: 'end',
              verticalPosition: 'top',
              panelClass: ['success-snackbar']
            });
            this.loadRequests();
          },
          error: (error) => {
            console.error('Error cancelling request:', error);
            const message = error.error?.message || 'Erreur lors de l\'annulation';
            this.snackBar.open('❌ ' + message, 'Fermer', {
              duration: 4000,
              horizontalPosition: 'end',
              verticalPosition: 'top',
              panelClass: ['error-snackbar']
            });
          }
        });
      }
    });
  }

  viewDetails(request: LeaveRequest): void {
    // TODO: Implémenter la modal de détails
    console.log('View details:', request);
  }

  // Méthode pour télécharger une pièce jointe
  downloadAttachment(attachmentId: string, fileName: string): void {
    this.attachmentService.downloadFile(attachmentId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.click();
        window.URL.revokeObjectURL(url);

        this.snackBar.open('✅ Fichier téléchargé', 'Fermer', {
          duration: 2000,
          panelClass: ['success-snackbar']
        });
      },
      error: (error) => {
        console.error('Error downloading file:', error);
        this.snackBar.open('❌ Erreur lors du téléchargement', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  // Méthode pour visualiser une pièce jointe (CORRIGÉE)
  viewAttachment(attachmentId: string): void {
    this.attachmentService.viewFile(attachmentId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');

        // Libérer l'URL après un délai
        setTimeout(() => window.URL.revokeObjectURL(url), 100);
      },
      error: async (error) => {
        console.error('Error viewing file:', error);

        // Essayer de lire le message d'erreur du blob
        if (error.error instanceof Blob) {
          try {
            const text = await error.error.text();
            console.error('Erreur serveur:', text);
            const errorObj = JSON.parse(text);
            this.snackBar.open(`❌ ${errorObj.message || 'Erreur lors de la visualisation'}`, 'Fermer', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          } catch (e) {
            this.snackBar.open('❌ Erreur lors de la visualisation du fichier', 'Fermer', {
              duration: 3000,
              panelClass: ['error-snackbar']
            });
          }
        } else {
          this.snackBar.open('❌ Erreur lors de la visualisation', 'Fermer', {
            duration: 3000,
            panelClass: ['error-snackbar']
          });
        }
      }
    });
  }

  // Utilitaires pour les pièces jointes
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

  formatDateRange(startDate: string, endDate: string): string {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
    return `${start.toLocaleDateString('fr-FR', options)} → ${end.toLocaleDateString('fr-FR', options)}`;
  }

  newRequest(): void {
    this.router.navigate(['/employee/new-request']);
  }
}