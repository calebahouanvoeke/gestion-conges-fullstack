import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { MatTooltipModule } from '@angular/material/tooltip'; 


import { LeaveRequestService } from '../../../core/services/leave-request.service';
import { LeaveRequest, LEAVE_TYPE_LABELS } from '../../../shared/models/leave-request.model';
import { AuthService } from '../../../core/services/auth.service';

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  leaves: LeaveRequest[];
  isWeekend: boolean;
}

interface CalendarWeek {
  days: CalendarDay[];
}

@Component({
  selector: 'app-team-calendar',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatSelectModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatTooltipModule 
  ],
  templateUrl: './team-calendar.component.html',
  styleUrls: ['./team-calendar.component.css']
})
export class TeamCalendarComponent implements OnInit {
  currentDate = new Date();
  selectedMonth = this.currentDate.getMonth();
  selectedYear = this.currentDate.getFullYear();
  
  calendar: CalendarWeek[] = [];
  allLeaves: LeaveRequest[] = [];
  loading = true;

  months = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  years: number[] = [];
  weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  leaveTypeLabels = LEAVE_TYPE_LABELS;

  showWeekends = true;
showOnlyMyLeaves = false;
currentUserId: string | null = null;
filteredLeaves: LeaveRequest[] = [];

constructor(
  private leaveRequestService: LeaveRequestService,
  private authService: AuthService  // AJOUTÉ
) {
  const currentYear = new Date().getFullYear();
  for (let i = -3; i <= 3; i++) {
    this.years.push(currentYear + i);
  }
}

ngOnInit(): void {
  const currentUser = this.authService.getCurrentUser();
  this.currentUserId = currentUser?.id || null;
  this.loadLeaves();
}


applyFilters(): void {
  if (this.showOnlyMyLeaves && this.currentUserId) {
    this.filteredLeaves = this.allLeaves.filter(leave => leave.userId === this.currentUserId);
  } else {
    this.filteredLeaves = [...this.allLeaves];
  }
  this.generateCalendar();
}

createCalendarDay(date: Date, isCurrentMonth: boolean): CalendarDay {
  // Utiliser filteredLeaves au lieu de allLeaves
  const leaves = this.filteredLeaves.filter(leave => {
    const startDate = new Date(leave.startDate);
    const endDate = new Date(leave.endDate);
    const checkDate = new Date(date);
    
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);
    checkDate.setHours(0, 0, 0, 0);
    
    return checkDate >= startDate && checkDate <= endDate;
  });

  const dayOfWeek = date.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  // Masquer les weekends si l'option est désactivée
  if (isWeekend && !this.showWeekends) {
    return { date, isCurrentMonth: false, leaves: [], isWeekend };
  }

  return { date, isCurrentMonth, leaves, isWeekend };
}

getUniqueEmployees(): number {
  const uniqueUsers = new Set(
    this.getMonthLeaves().map(leave => leave.userId)
  );
  return uniqueUsers.size;
}

getTotalLeaveDays(): number {
  return this.getMonthLeaves().reduce((total, leave) => {
    return total + (leave.totalDays || 0);
  }, 0);
}

getMonthLeaves(): LeaveRequest[] {
  return this.filteredLeaves.filter(leave => {
    const startDate = new Date(leave.startDate);
    const endDate = new Date(leave.endDate);
    
    return (startDate.getMonth() === this.selectedMonth && startDate.getFullYear() === this.selectedYear) ||
           (endDate.getMonth() === this.selectedMonth && endDate.getFullYear() === this.selectedYear);
  });
}

  loadLeaves(): void {
    this.loading = true;
    this.leaveRequestService.getTeamRequests().subscribe({
      next: (requests) => {
        this.allLeaves = requests.filter(r => r.status === 'VALIDEE');
        this.generateCalendar();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading leaves:', error);
        this.loading = false;
      }
    });
  }

  generateCalendar(): void {
    this.calendar = [];
    
    const firstDay = new Date(this.selectedYear, this.selectedMonth, 1);
    const lastDay = new Date(this.selectedYear, this.selectedMonth + 1, 0);
    
    // Jour de la semaine du premier jour (0 = dimanche, 1 = lundi, etc.)
    let startDay = firstDay.getDay();
    startDay = startDay === 0 ? 6 : startDay - 1; // Ajuster pour commencer lundi
    
    // Ajouter les jours du mois précédent
    const previousMonth = new Date(this.selectedYear, this.selectedMonth, 0);
    const previousMonthDays = previousMonth.getDate();
    
    let week: CalendarDay[] = [];
    
    for (let i = startDay - 1; i >= 0; i--) {
      const date = new Date(this.selectedYear, this.selectedMonth - 1, previousMonthDays - i);
      week.push(this.createCalendarDay(date, false));
    }
    
    // Ajouter les jours du mois actuel
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(this.selectedYear, this.selectedMonth, day);
      week.push(this.createCalendarDay(date, true));
      
      if (week.length === 7) {
        this.calendar.push({ days: week });
        week = [];
      }
    }
    
    // Compléter la dernière semaine avec les jours du mois suivant
    if (week.length > 0) {
      let day = 1;
      while (week.length < 7) {
        const date = new Date(this.selectedYear, this.selectedMonth + 1, day);
        week.push(this.createCalendarDay(date, false));
        day++;
      }
      this.calendar.push({ days: week });
    }
  }


  previousMonth(): void {
    if (this.selectedMonth === 0) {
      this.selectedMonth = 11;
      this.selectedYear--;
    } else {
      this.selectedMonth--;
    }
    this.generateCalendar();
  }

  nextMonth(): void {
    if (this.selectedMonth === 11) {
      this.selectedMonth = 0;
      this.selectedYear++;
    } else {
      this.selectedMonth++;
    }
    this.generateCalendar();
  }

  goToToday(): void {
    const today = new Date();
    this.selectedMonth = today.getMonth();
    this.selectedYear = today.getFullYear();
    this.generateCalendar();
  }

  onMonthChange(): void {
    this.generateCalendar();
  }

  isToday(date: Date): boolean {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  }

  getLeaveColor(index: number): string {
    const colors = ['#e3f2fd', '#f3e5f5', '#e8f5e9', '#fff3e0', '#fce4ec'];
    return colors[index % colors.length];
  }

  getTooltipText(leave: LeaveRequest): string {
  const userName = leave.userFullName || 'Utilisateur';
  const leaveType = this.leaveTypeLabels[leave.type];
  return `${userName} - ${leaveType}`;
}

getFirstName(leave: LeaveRequest): string {
  return leave.userFullName?.split(' ')[0] || 'N/A';
}
}