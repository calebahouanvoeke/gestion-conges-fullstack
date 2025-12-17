import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { Router } from '@angular/router';
import { LoginRequest, JwtResponse, User } from '../../shared/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = 'http://localhost:8080/api/auth';
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'current_user';
  private readonly TOKEN_EXPIRY_KEY = 'token_expiry';
  
  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();
  
  private expirationCheckInterval: any;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // Démarrer la vérification périodique de l'expiration
    this.startExpirationCheck();
  }

  login(credentials: LoginRequest): Observable<JwtResponse> {
    return this.http.post<JwtResponse>(`${this.API_URL}/login`, credentials)
      .pipe(
        tap(response => {
          this.saveToken(response.token);
          this.saveTokenExpiry(response.token);
          
          // Créer le user depuis la réponse du login
          const user: User = {
            id: response.id,
            email: response.email,
            firstName: response.firstName,
            lastName: response.lastName,
            role: response.role
          };
          
          this.saveUser(user);
          this.currentUserSubject.next(user);
          
          this.refreshCurrentUser();
        })
      );
  }

  updateCurrentUser(user: User): void {
    this.saveUser(user);
    this.currentUserSubject.next(user);
  }

  refreshCurrentUser(): void {
    this.http.get<User>(`${this.API_URL}/me`).subscribe({
      next: (user) => {
        this.saveUser(user);
        this.currentUserSubject.next(user);
      },
      error: (error) => {
        console.error('Error refreshing user:', error);
        if (error.status === 401) {
          this.handleExpiredSession();
        }
      }
    });
  }

  logout(): void {
    this.clearAuthData();
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }

    // Vérifier si le token a expiré
    if (this.isTokenExpired(token)) {
      this.handleExpiredSession();
      return false;
    }

    return true;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }

  hasAnyRole(roles: string[]): boolean {
    const user = this.getCurrentUser();
    return user ? roles.includes(user.role) : false;
  }

  /**
   * Retourne le temps restant avant expiration en minutes
   */
  getTimeUntilExpiration(): number | null {
    const expiryStr = localStorage.getItem(this.TOKEN_EXPIRY_KEY);
    if (!expiryStr) return null;

    const expiry = parseInt(expiryStr, 10);
    const now = Date.now();
    const remaining = expiry - now;

    return remaining > 0 ? Math.floor(remaining / 60000) : 0;
  }

  /**
   * Vérifie si le token est proche de l'expiration (< 5 minutes)
   */
  isTokenExpiringSoon(): boolean {
    const remaining = this.getTimeUntilExpiration();
    return remaining !== null && remaining < 5;
  }

  private saveToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  private saveUser(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  private saveTokenExpiry(token: string): void {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp * 1000; // Convertir en millisecondes
      localStorage.setItem(this.TOKEN_EXPIRY_KEY, expiry.toString());
    } catch (error) {
      console.error('Error saving token expiry:', error);
    }
  }

  private getUserFromStorage(): User | null {
    const userStr = localStorage.getItem(this.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp * 1000;
      return Date.now() >= expiry;
    } catch {
      return true;
    }
  }

  private clearAuthData(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    localStorage.removeItem(this.TOKEN_EXPIRY_KEY);
    this.currentUserSubject.next(null);
  }

  private handleExpiredSession(): void {
    console.log('Session expired');
    this.clearAuthData();
    
    // Rediriger vers login avec indication d'expiration
    this.router.navigate(['/login'], {
      queryParams: { expired: 'true' }
    });
  }

  /**
   * Vérifie périodiquement l'expiration du token
   */
  private startExpirationCheck(): void {
    // Vérifier toutes les minutes
    this.expirationCheckInterval = setInterval(() => {
      if (this.getToken() && !this.isAuthenticated()) {
        this.handleExpiredSession();
      }
    }, 60000); // 60 secondes
  }

  /**
   * Arrête la vérification d'expiration (appelé lors de la destruction)
   */
  stopExpirationCheck(): void {
    if (this.expirationCheckInterval) {
      clearInterval(this.expirationCheckInterval);
    }
  }
}