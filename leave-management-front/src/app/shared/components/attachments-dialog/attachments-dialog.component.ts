import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatListModule } from '@angular/material/list';
import { AttachmentService, Attachment } from '../../../core/services/attachment.service';

@Component({
  selector: 'app-attachments-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatListModule
  ],
  template: `
    <h2 mat-dialog-title>
      <mat-icon>attach_file</mat-icon>
      Pièces jointes
    </h2>

    <mat-dialog-content>
      <div *ngIf="loading" class="loading">
        <mat-spinner diameter="40"></mat-spinner>
        <p>Chargement...</p>
      </div>

      <div *ngIf="!loading && attachments.length === 0" class="empty-state">
        <mat-icon>inbox</mat-icon>
        <p>Aucune pièce jointe</p>
      </div>

      <mat-list *ngIf="!loading && attachments.length > 0">
        <mat-list-item *ngFor="let attachment of attachments">
          <mat-icon matListItemIcon [style.color]="'#9c27b0'">
            {{ getFileIcon(attachment.fileType) }}
          </mat-icon>
          
          <div matListItemTitle>{{ attachment.fileName }}</div>
          <div matListItemLine>
            {{ formatFileSize(attachment.fileSize) }} • 
            {{ attachment.uploadedAt | date:'dd/MM/yyyy à HH:mm' }}
          </div>

          <div matListItemMeta class="attachment-actions">
            <button mat-icon-button (click)="viewFile(attachment.id)" matTooltip="Visualiser">
              <mat-icon>visibility</mat-icon>
            </button>
            <button mat-icon-button (click)="downloadFile(attachment.id, attachment.fileName)" 
                    matTooltip="Télécharger">
              <mat-icon>download</mat-icon>
            </button>
          </div>
        </mat-list-item>
      </mat-list>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="close()">Fermer</button>
    </mat-dialog-actions>
  `,
  styles: [`
    h2 {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    mat-dialog-content {
      min-height: 200px;
      max-height: 500px;
    }

    .loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px;
      gap: 16px;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px;
      color: #999;
    }

    .empty-state mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      opacity: 0.3;
      margin-bottom: 16px;
    }

    mat-list-item {
      border-bottom: 1px solid #e0e0e0;
    }

    .attachment-actions {
      display: flex;
      gap: 8px;
    }
  `]
})
export class AttachmentsDialogComponent implements OnInit {
  attachments: Attachment[] = [];
  loading = true;

  constructor(
    public dialogRef: MatDialogRef<AttachmentsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { leaveRequestId: string },
    private attachmentService: AttachmentService
  ) {}

  ngOnInit(): void {
    this.loadAttachments();
  }

  loadAttachments(): void {
    this.attachmentService.getAttachmentsByLeaveRequest(this.data.leaveRequestId).subscribe({
      next: (attachments) => {
        this.attachments = attachments;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading attachments:', error);
        this.loading = false;
      }
    });
  }

  viewFile(attachmentId: string): void {
    const url = this.attachmentService.viewFile(attachmentId);
    window.open(url, '_blank');
  }

  downloadFile(attachmentId: string, fileName: string): void {
    this.attachmentService.downloadFile(attachmentId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => console.error('Error downloading:', error)
    });
  }

  getFileIcon(fileType: string): string {
    return this.attachmentService.getFileIcon(fileType);
  }

  formatFileSize(bytes: number): string {
    return this.attachmentService.formatFileSize(bytes);
  }

  close(): void {
    this.dialogRef.close();
  }
}