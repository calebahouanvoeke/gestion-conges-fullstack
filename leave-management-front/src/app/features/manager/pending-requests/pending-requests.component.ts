import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { LeaveRequestService } from '../../../core/services/leave-request.service';
import { LeaveRequest, LEAVE_TYPE_LABELS } from '../../../shared/models/leave-request.model';

import { AttachmentService } from '../../../core/services/attachment.service';
import { MatTooltipModule } from '@angular/material/tooltip';





@Component({
  selector: 'app-pending-requests',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatTooltipModule 
  ],
  templateUrl: './pending-requests.component.html',
  styleUrls: ['./pending-requests.component.css']
})
export class PendingRequestsComponent implements OnInit {
  pendingRequests: LeaveRequest[] = [];
  loading = true;
  selectedRequest: LeaveRequest | null = null;
  comment = '';
  processing = false;

  leaveTypeLabels = LEAVE_TYPE_LABELS;

  constructor(
    private leaveRequestService: LeaveRequestService,
    private snackBar: MatSnackBar,
    private attachmentService: AttachmentService
  ) {}

  ngOnInit(): void {
    this.loadPendingRequests();
  }

  loadPendingRequests(): void {
    this.loading = true;
    this.leaveRequestService.getPendingRequests().subscribe({
      next: (requests) => {
        this.pendingRequests = requests;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading pending requests:', error);
        this.loading = false;
        this.snackBar.open('Erreur lors du chargement des demandes', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  selectRequest(request: LeaveRequest): void {
    this.selectedRequest = request;
    this.comment = '';
  }


getFileIcon(fileType: string): string {
  return this.attachmentService.getFileIcon(fileType);
}

formatFileSize(bytes: number): string {
  return this.attachmentService.formatFileSize(bytes);
}

// Méthode pour visualiser une pièce jointe (CORRIGÉE)
viewAttachment(attachmentId: string): void {
  this.attachmentService.viewFile(attachmentId).subscribe({
    next: (blob) => {
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      
      // Optionnel : libérer l'URL après un délai
      setTimeout(() => window.URL.revokeObjectURL(url), 100);
    },
    error: (error) => {
      console.error('Error viewing file:', error);
      this.snackBar.open('❌ Erreur lors de la visualisation', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
    }
  });
}

downloadAttachment(attachmentId: string, fileName: string): void {
  this.attachmentService.downloadFile(attachmentId).subscribe({
    next: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      window.URL.revokeObjectURL(url);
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

  approveRequest(): void {
    if (!this.selectedRequest) return;

    if (!this.comment.trim()) {
      this.snackBar.open('Veuillez ajouter un commentaire', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.processing = true;
    this.leaveRequestService.approveRequest(this.selectedRequest.id!, this.comment).subscribe({
      next: () => {
        this.processing = false;
        this.snackBar.open('✅ Demande approuvée avec succès', 'Fermer', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.selectedRequest = null;
        this.comment = '';
        this.loadPendingRequests();
      },
      error: (error) => {
        this.processing = false;
        console.error('Error approving request:', error);
        const message = error.error?.message || 'Erreur lors de l\'approbation';
        this.snackBar.open('❌ ' + message, 'Fermer', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  rejectRequest(): void {
    if (!this.selectedRequest) return;

    if (!this.comment.trim()) {
      this.snackBar.open('Veuillez ajouter un motif de rejet', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.processing = true;
    this.leaveRequestService.rejectRequest(this.selectedRequest.id!, this.comment).subscribe({
      next: () => {
        this.processing = false;
        this.snackBar.open('✅ Demande rejetée', 'Fermer', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.selectedRequest = null;
        this.comment = '';
        this.loadPendingRequests();
      },
      error: (error) => {
        this.processing = false;
        console.error('Error rejecting request:', error);
        const message = error.error?.message || 'Erreur lors du rejet';
        this.snackBar.open('❌ ' + message, 'Fermer', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  cancelSelection(): void {
    this.selectedRequest = null;
    this.comment = '';
  }

  formatDateRange(startDate: string, endDate: string): string {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
    return `${start.toLocaleDateString('fr-FR', options)} → ${end.toLocaleDateString('fr-FR', options)}`;
  }
}