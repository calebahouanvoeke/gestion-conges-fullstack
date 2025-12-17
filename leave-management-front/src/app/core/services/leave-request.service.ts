import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LeaveRequest } from '../../shared/models/leave-request.model';

@Injectable({
  providedIn: 'root'
})
export class LeaveRequestService {
  private readonly API_URL = 'http://localhost:8080/api/leave-requests';

  constructor(private http: HttpClient) {}

  getMyRequests(): Observable<LeaveRequest[]> {
    return this.http.get<LeaveRequest[]>(this.API_URL);
  }

  getRequestById(id: string): Observable<LeaveRequest> {
    return this.http.get<LeaveRequest>(`${this.API_URL}/${id}`);
  }

  createRequest(request: LeaveRequest): Observable<LeaveRequest> {
    return this.http.post<LeaveRequest>(this.API_URL, request);
  }

  updateRequest(id: string, request: LeaveRequest): Observable<LeaveRequest> {
    return this.http.put<LeaveRequest>(`${this.API_URL}/${id}`, request);
  }

  cancelRequest(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  getPendingRequests(): Observable<LeaveRequest[]> {
    return this.http.get<LeaveRequest[]>(`${this.API_URL}/pending`);
  }

  getTeamRequests(): Observable<LeaveRequest[]> {
    return this.http.get<LeaveRequest[]>(`${this.API_URL}/team`);
  }

  approveRequest(id: string, comment: string): Observable<LeaveRequest> {
    return this.http.put<LeaveRequest>(`${this.API_URL}/${id}/approve`, { comment });
  }

  rejectRequest(id: string, comment: string): Observable<LeaveRequest> {
    return this.http.put<LeaveRequest>(`${this.API_URL}/${id}/reject`, { comment });
  }
}