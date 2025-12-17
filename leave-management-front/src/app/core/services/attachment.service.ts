import { Injectable } from '@angular/core';
import { HttpClient, HttpEvent, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Attachment {
  id: string;
  leaveRequestId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  uploadedBy: string;
}

@Injectable({
  providedIn: 'root'
})
export class AttachmentService {
  private readonly API_URL = 'http://localhost:8080/api/attachments';

  constructor(private http: HttpClient) {}

  uploadFile(leaveRequestId: string, file: File): Observable<HttpEvent<Attachment>> {
    const formData = new FormData();
    formData.append('file', file);

    const req = new HttpRequest(
      'POST',
      `${this.API_URL}/upload/${leaveRequestId}`,
      formData,
      {
        reportProgress: true
      }
    );

    return this.http.request<Attachment>(req);
  }

  getAttachmentsByLeaveRequest(leaveRequestId: string): Observable<Attachment[]> {
    return this.http.get<Attachment[]>(`${this.API_URL}/leave-request/${leaveRequestId}`);
  }

  downloadFile(attachmentId: string): Observable<Blob> {
    return this.http.get(`${this.API_URL}/download/${attachmentId}`, {
      responseType: 'blob'
    });
  }

 viewFile(attachmentId: string): Observable<Blob> {
    return this.http.get(`${this.API_URL}/view/${attachmentId}`, {
      responseType: 'blob'
    });
  }

  deleteAttachment(attachmentId: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${attachmentId}`);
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
}