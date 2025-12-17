import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';

import { AuthService } from '../../../core/services/auth.service';
import { LeaveRequestService } from '../../../core/services/leave-request.service';
import { LeaveBalanceService } from '../../../core/services/leave-balance.service';
import { User } from '../../../shared/models/user.model';
import { LeaveRequest, LEAVE_TYPE_LABELS, LEAVE_STATUS_LABELS } from '../../../shared/models/leave-request.model';
import { LeaveBalance } from '../../../shared/models/leave-balance.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  leaveBalance: LeaveBalance | null = null;
  upcomingLeaves: LeaveRequest[] = [];
  recentRequests: LeaveRequest[] = [];
  loading = true;

  leaveTypeLabels = LEAVE_TYPE_LABELS;
  leaveStatusLabels = LEAVE_STATUS_LABELS;

  constructor(
    private authService: AuthService,
    private leaveRequestService: LeaveRequestService,
    private leaveBalanceService: LeaveBalanceService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;

    this.leaveBalanceService.getMyBalance().subscribe({
      next: (balance) => {
        this.leaveBalance = balance;
      },
      error: (error) => {
        console.error('Error loading balance:', error);
      }
    });

    this.leaveRequestService.getMyRequests().subscribe({
      next: (requests) => {
        this.recentRequests = requests.slice(0, 5);
        
        this.upcomingLeaves = requests.filter(
          r => r.status === 'VALIDEE' && new Date(r.startDate) > new Date()
        ).slice(0, 3);
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading requests:', error);
        this.loading = false;
      }
    });
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'EN_ATTENTE': 'status-pending',
      'VALIDEE': 'status-approved',
      'REJETEE': 'status-rejected',
      'ANNULEE': 'status-cancelled'
    };
    return classes[status] || '';
  }

  navigateToNewRequest(): void {
    this.router.navigate(['/employee/new-request']);
  }

  navigateToMyRequests(): void {
    this.router.navigate(['/employee/my-requests']);
  }

  getBalancePercentage(used: number, total: number): number {
    return total > 0 ? (used / total) * 100 : 0;
  }
}