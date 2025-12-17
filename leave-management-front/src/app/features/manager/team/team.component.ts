import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { UserService } from '../../../core/services/user.service';
import { LeaveRequestService } from '../../../core/services/leave-request.service';
import { LeaveBalanceService } from '../../../core/services/leave-balance.service';
import { User } from '../../../shared/models/user.model';
import { LeaveRequest, LEAVE_TYPE_LABELS, LEAVE_STATUS_LABELS } from '../../../shared/models/leave-request.model';
import { LeaveBalance } from '../../../shared/models/leave-balance.model';

interface TeamMemberWithData {
  user: User;
  balance?: LeaveBalance;
  requests?: LeaveRequest[];
  upcomingLeaves?: LeaveRequest[];
}

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    MatSnackBarModule
  ],
  templateUrl: './team.component.html',
  styleUrls: ['./team.component.css']
})
export class TeamComponent implements OnInit {
  teamMembers: TeamMemberWithData[] = [];
  selectedMember: TeamMemberWithData | null = null;
  loading = true;

  leaveTypeLabels = LEAVE_TYPE_LABELS;
  leaveStatusLabels = LEAVE_STATUS_LABELS;

  constructor(
    private userService: UserService,
    private leaveRequestService: LeaveRequestService,
    private leaveBalanceService: LeaveBalanceService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadTeam();
  }

  loadTeam(): void {
    this.loading = true;
    
    this.userService.getTeamMembers().subscribe({
      next: (members) => {
        this.teamMembers = members.map(user => ({ user }));
        
        // Charger les données de chaque membre
        this.teamMembers.forEach(member => {
          this.loadMemberData(member);
        });
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading team:', error);
        this.loading = false;
        this.snackBar.open('Erreur lors du chargement de l\'équipe', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  loadMemberData(member: TeamMemberWithData): void {
    // Charger le solde
    this.leaveBalanceService.getBalanceByUserId(member.user.id).subscribe({
      next: (balance) => {
        member.balance = balance;
      },
      error: (error) => {
        console.error('Error loading balance for', member.user.email, error);
      }
    });

    // Charger les demandes (on les récupère via le service qui filtre par équipe)
    this.leaveRequestService.getTeamRequests().subscribe({
      next: (allRequests) => {
        member.requests = allRequests.filter(r => r.userId === member.user.id);
        
        // Filtrer les congés à venir validés
        member.upcomingLeaves = member.requests.filter(
          r => r.status === 'VALIDEE' && new Date(r.startDate) > new Date()
        ).slice(0, 3);
      },
      error: (error) => {
        console.error('Error loading requests for', member.user.email, error);
      }
    });
  }

  selectMember(member: TeamMemberWithData): void {
    this.selectedMember = member;
  }

  closeDetails(): void {
    this.selectedMember = null;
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

  formatDateRange(startDate: string, endDate: string): string {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
    return `${start.toLocaleDateString('fr-FR', options)} → ${end.toLocaleDateString('fr-FR', options)}`;
  }

  getPendingCount(member: TeamMemberWithData): number {
    return member.requests?.filter(r => r.status === 'EN_ATTENTE').length || 0;
  }

  getBalancePercentage(used: number, total: number): number {
    return total > 0 ? (used / total) * 100 : 0;
  }



getPendingRequests(member: TeamMemberWithData): LeaveRequest[] {
  return member.requests?.filter(r => r.status === 'EN_ATTENTE') || [];
}

getApprovedRequests(member: TeamMemberWithData): LeaveRequest[] {
  return member.requests?.filter(r => r.status === 'VALIDEE') || [];
}

}