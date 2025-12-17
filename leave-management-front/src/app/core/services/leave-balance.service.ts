import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, tap } from 'rxjs';
import { LeaveBalance } from '../../shared/models/leave-balance.model';

@Injectable({
  providedIn: 'root'
})
export class LeaveBalanceService {
  private readonly API_URL = 'http://localhost:8080/api/leave-balances';

  constructor(private http: HttpClient) {}

getMyBalance(): Observable<LeaveBalance> {
  console.log('Calling getMyBalance with token:', localStorage.getItem('auth_token'));
  return this.http.get<LeaveBalance>(`${this.API_URL}/me`).pipe(
    tap(response => console.log('Balance response:', response)),
    catchError((error: any) => {
      console.error('Balance error:', error);
      throw error;
    })
  );
}

  getBalanceByUserId(userId: string): Observable<LeaveBalance> {
    return this.http.get<LeaveBalance>(`${this.API_URL}/user/${userId}`);
  }

  updateBalance(id: string, balance: Partial<LeaveBalance>): Observable<LeaveBalance> {
    return this.http.put<LeaveBalance>(`${this.API_URL}/${id}`, balance);
  }
}