import { Injectable, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class InactivityService {
  // Durées en millisecondes
  private readonly INACTIVITY_TIME = 30 * 60 * 1000; // 30 minutes
  private readonly WARNING_TIME = 25 * 60 * 1000; // Avertir 5 minutes avant
  
  private inactivityTimer: any;
  private warningTimer: any;
  private isMonitoring = false;
  
  // Événements qui réinitialisent le timer
  private readonly ACTIVITY_EVENTS = [
    'mousedown',
    'mousemove',
    'keypress',
    'scroll',
    'touchstart',
    'click',
    'wheel'
  ];

  constructor(
    private ngZone: NgZone,
    private router: Router,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {}

  /**
   * Démarre le monitoring de l'inactivité
   */
  startMonitoring(): void {
    if (this.isMonitoring || !this.authService.isAuthenticated()) {
      return;
    }

    console.log('🔍 Monitoring d\'inactivité démarré');
    this.isMonitoring = true;
    this.resetTimers();

    // Écouter les événements en dehors de la zone Angular pour les performances
    this.ngZone.runOutsideAngular(() => {
      this.ACTIVITY_EVENTS.forEach(event => {
        document.addEventListener(event, this.onUserActivity, true);
      });
    });
  }

  /**
   * Arrête le monitoring
   */
  stopMonitoring(): void {
    if (!this.isMonitoring) {
      return;
    }

    console.log('🛑 Monitoring d\'inactivité arrêté');
    this.isMonitoring = false;
    this.clearTimers();

    this.ACTIVITY_EVENTS.forEach(event => {
      document.removeEventListener(event, this.onUserActivity, true);
    });
  }

  /**
   * Gère l'activité utilisateur (arrow function pour conserver le contexte)
   */
  private onUserActivity = (): void => {
    if (this.isMonitoring && this.authService.isAuthenticated()) {
      this.resetTimers();
    }
  };

  /**
   * Réinitialise les timers d'inactivité
   */
  private resetTimers(): void {
    this.clearTimers();

    // Timer d'avertissement (5 minutes avant expiration)
    this.warningTimer = setTimeout(() => {
      this.ngZone.run(() => {
        this.showWarning();
      });
    }, this.WARNING_TIME);

    // Timer d'expiration
    this.inactivityTimer = setTimeout(() => {
      this.ngZone.run(() => {
        this.handleInactivity();
      });
    }, this.INACTIVITY_TIME);
  }

  /**
   * Affiche un avertissement avant déconnexion
   */
  private showWarning(): void {
    const snackBarRef = this.snackBar.open(
      '⚠️ Vous serez déconnecté dans 5 minutes pour inactivité',
      'Rester connecté',
      {
        duration: 300000, // 5 minutes
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['warning-snackbar']
      }
    );

    // Si l'utilisateur clique sur le bouton, réinitialiser
    snackBarRef.onAction().subscribe(() => {
      console.log('✅ Utilisateur actif - session maintenue');
      this.resetTimers();
    });
  }

  /**
   * Gère la déconnexion pour inactivité
   */
  private handleInactivity(): void {
    console.log('⏰ Session expirée pour inactivité');
    
    this.stopMonitoring();
    
    this.snackBar.open(
      '🔒 Vous avez été déconnecté pour inactivité',
      'Fermer',
      {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      }
    );

    this.authService.logout();
    this.router.navigate(['/login'], {
      queryParams: { reason: 'inactivity' }
    });
  }

  /**
   * Nettoie les timers
   */
  private clearTimers(): void {
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
      this.inactivityTimer = null;
    }
    if (this.warningTimer) {
      clearTimeout(this.warningTimer);
      this.warningTimer = null;
    }
  }

  /**
   * Retourne l'état du monitoring
   */
  isActive(): boolean {
    return this.isMonitoring;
  }
}