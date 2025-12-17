import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { AuthService } from './core/services/auth.service';
import { InactivityService } from './core/services/inactivity.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent],
  template: `
    <app-navbar *ngIf="isAuthenticated()"></app-navbar>
    <router-outlet></router-outlet>
  `,
  styles: []
})
export class AppComponent implements OnInit, OnDestroy {
  
  constructor(
    private authService: AuthService,
    private inactivityService: InactivityService,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('🚀 Application démarrée');

    // Démarrer le monitoring d'inactivité si authentifié
    if (this.authService.isAuthenticated()) {
      this.inactivityService.startMonitoring();
    }

    // Surveiller les changements de route
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      console.log('📍 Navigation vers:', event.urlAfterRedirects);

      if (this.authService.isAuthenticated()) {
        // Démarrer le monitoring si pas déjà actif
        if (!this.inactivityService.isActive()) {
          this.inactivityService.startMonitoring();
        }
      } else {
        // Arrêter le monitoring si non authentifié
        this.inactivityService.stopMonitoring();
      }
    });

    // Surveiller les changements d'état d'authentification
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        console.log('👤 Utilisateur connecté:', user.email);
        this.inactivityService.startMonitoring();
      } else {
        console.log('👤 Utilisateur déconnecté');
        this.inactivityService.stopMonitoring();
      }
    });
  }

  ngOnDestroy(): void {
    console.log('🛑 Application fermée');
    this.inactivityService.stopMonitoring();
    this.authService.stopExpirationCheck();
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }
}