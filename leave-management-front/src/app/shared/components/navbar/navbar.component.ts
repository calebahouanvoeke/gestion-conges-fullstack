import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';      // ← AJOUTÉ
import { MatDividerModule } from '@angular/material/divider';  // ← AJOUTÉ

import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../models/user.model';
import { LeaveRequestService } from '../../../core/services/leave-request.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatBadgeModule,
    MatChipsModule,      // ← AJOUTÉ
    MatDividerModule     // ← AJOUTÉ
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  currentUser: User | null = null;

  constructor(
  private authService: AuthService,
  private router: Router,
  private leaveRequestService: LeaveRequestService  // AJOUTÉ
) {}

  pendingCount = 0;

ngOnInit(): void {
  this.authService.currentUser$.subscribe(user => {
    this.currentUser = user;
    if (user && this.isManager()) {
      this.loadPendingCount();
    }
  });
}

loadPendingCount(): void {
  // Importer LeaveRequestService
  this.leaveRequestService.getPendingRequests().subscribe({
    next: (requests) => {
      this.pendingCount = requests.length;
    },
    error: (error) => console.error('Error loading pending count:', error)
  });
}

  logout(): void {
    this.authService.logout();
  }

  isEmployee(): boolean {
    return this.authService.hasRole('EMPLOYEE');
  }

  isManager(): boolean {
    return this.authService.hasAnyRole(['MANAGER', 'ADMIN']);
  }

  isAdmin(): boolean {
    return this.authService.hasRole('ADMIN');
  }

 getUserInitials(): string {
  if (!this.currentUser?.firstName || !this.currentUser?.lastName) {
    return '??';
  }
  const initials = `${this.currentUser.firstName.charAt(0)}${this.currentUser.lastName.charAt(0)}`;
  return initials.toUpperCase();
}
}