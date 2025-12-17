import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';

import { AuthService } from '../../../core/services/auth.service';
import { LeaveRequestService } from '../../../core/services/leave-request.service';
import { UserService } from '../../../core/services/user.service';
import { User } from '../../../shared/models/user.model';
import { LeaveRequest, LEAVE_TYPE_LABELS } from '../../../shared/models/leave-request.model';
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    MatChipsModule,
    MatProgressSpinnerModule
],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class ManagerDashboardComponent implements OnInit {
  currentUser: User | null = null;
  pendingRequests: LeaveRequest[] = [];
  teamMembers: User[] = [];
  loading = true;

  leaveTypeLabels = LEAVE_TYPE_LABELS;

  constructor(
    private authService: AuthService,
    private leaveRequestService: LeaveRequestService,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;

    this.leaveRequestService.getPendingRequests().subscribe({
      next: (requests) => {
        this.pendingRequests = requests;
      },
      error: (error) => {
        console.error('Error loading pending requests:', error);
      }
    });

    this.userService.getTeamMembers().subscribe({
      next: (members) => {
        this.teamMembers = members;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading team members:', error);
        this.loading = false;
      }
    });
  }

  navigateToPendingRequests(): void {
    this.router.navigate(['/manager/pending-requests']);
  }

  navigateToTeam(): void {
    this.router.navigate(['/manager/team']);
  }

  formatDateRange(startDate: string, endDate: string): string {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit' };
    return `${start.toLocaleDateString('fr-FR', options)} → ${end.toLocaleDateString('fr-FR', options)}`;
  }
}