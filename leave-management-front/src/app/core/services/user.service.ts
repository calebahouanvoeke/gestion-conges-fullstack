import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../../shared/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API_URL = 'http://localhost:8080/api/users';

  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.API_URL);
  }

  getUserById(id: string): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/${id}`);
  }

  createUser(user: User): Observable<User> {
    return this.http.post<User>(this.API_URL, user);
  }

  updateUser(id: string, user: User): Observable<User> {
    return this.http.put<User>(`${this.API_URL}/${id}`, user);
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  getTeamMembers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.API_URL}/team`);
  }

  updateMyProfile(userData: Partial<User>): Observable<User> {
  return this.http.put<User>(`${this.API_URL}/me`, userData);
}

changePassword(passwordData: { currentPassword: string; newPassword: string }): Observable<any> {
  return this.http.post(`${this.API_URL}/me/change-password`, passwordData);
}
}