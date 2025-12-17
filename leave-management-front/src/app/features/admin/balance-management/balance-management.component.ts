import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';

import { UserService } from '../../../core/services/user.service';
import { LeaveBalanceService } from '../../../core/services/leave-balance.service';
import { User } from '../../../shared/models/user.model';
import { LeaveBalance } from '../../../shared/models/leave-balance.model';

interface UserWithBalance {
  user: User;
  balance?: LeaveBalance;
}

@Component({
  selector: 'app-balance-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatTabsModule
  ],
  templateUrl: './balance-management.component.html',
  styleUrls: ['./balance-management.component.css']
})
export class BalanceManagementComponent implements OnInit {
  usersWithBalances: UserWithBalance[] = [];
  selectedUser: UserWithBalance | null = null;
  balanceForm!: FormGroup;
  loading = true;
  showForm = false;
  currentYear = new Date().getFullYear();

  years: number[] = [];

  displayedColumns: string[] = ['avatar', 'name', 'year', 'cp', 'rtt', 'used', 'remaining', 'actions'];

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private leaveBalanceService: LeaveBalanceService,
    private snackBar: MatSnackBar
  ) {
    // Générer les années (année actuelle et 2 suivantes)
    for (let i = 0; i < 3; i++) {
      this.years.push(this.currentYear + i);
    }
  }

  ngOnInit(): void {
    this.initForm();
    this.loadUsersWithBalances();
  }

  initForm(): void {
    this.balanceForm = this.fb.group({
      userId: ['', Validators.required],
      year: [this.currentYear, Validators.required],
      cpBalance: [25, [Validators.required, Validators.min(0)]],
      rttBalance: [12, [Validators.required, Validators.min(0)]],
      cpUsed: [0, [Validators.required, Validators.min(0)]],
      rttUsed: [0, [Validators.required, Validators.min(0)]]
    });
  }

  loadUsersWithBalances(): void {
    this.loading = true;
    
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.usersWithBalances = users
          .filter(u => u.role === 'EMPLOYEE' || u.role === 'MANAGER')
          .map(user => ({ user }));
        
        // Charger les soldes pour chaque utilisateur
        this.usersWithBalances.forEach(item => {
          this.loadUserBalance(item);
        });
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.loading = false;
        this.snackBar.open('Erreur lors du chargement', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  loadUserBalance(item: UserWithBalance): void {
    this.leaveBalanceService.getBalanceByUserId(item.user.id).subscribe({
      next: (balance) => {
        item.balance = balance;
      },
      error: (error) => {
        console.error('Error loading balance for', item.user.email, error);
      }
    });
  }

  openEditForm(item: UserWithBalance): void {
    if (!item.balance) {
      this.snackBar.open('Solde non chargé', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.selectedUser = item;
    this.showForm = true;
    
    this.balanceForm.patchValue({
      userId: item.user.id,
      year: item.balance.year,
      cpBalance: item.balance.cpBalance,
      rttBalance: item.balance.rttBalance,
      cpUsed: item.balance.cpUsed,
      rttUsed: item.balance.rttUsed
    });
  }

  cancelForm(): void {
    this.showForm = false;
    this.selectedUser = null;
    this.balanceForm.reset({ year: this.currentYear, cpBalance: 25, rttBalance: 12, cpUsed: 0, rttUsed: 0 });
  }

  onSubmit(): void {
    if (this.balanceForm.invalid || !this.selectedUser?.balance) {
      this.snackBar.open('Formulaire invalide', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const balanceData = {
      year: this.balanceForm.value.year,
      cpBalance: this.balanceForm.value.cpBalance,
      rttBalance: this.balanceForm.value.rttBalance,
      cpUsed: this.balanceForm.value.cpUsed,
      rttUsed: this.balanceForm.value.rttUsed
    };

    this.loading = true;
    this.leaveBalanceService.updateBalance(this.selectedUser.balance.id, balanceData).subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open('✅ Solde mis à jour avec succès', 'Fermer', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.cancelForm();
        this.loadUsersWithBalances();
      },
      error: (error) => {
        this.loading = false;
        const message = error.error?.message || 'Erreur lors de la mise à jour';
        this.snackBar.open('❌ ' + message, 'Fermer', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  getUserInitials(user: User): string {
    return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`;
  }

  getBalancePercentage(used: number, total: number): number {
    return total > 0 ? (used / total) * 100 : 0;
  }

  calculateRemaining(balance: LeaveBalance, type: 'cp' | 'rtt'): number {
    if (type === 'cp') {
      return balance.cpBalance - balance.cpUsed;
    }
    return balance.rttBalance - balance.rttUsed;
  }

  getStatusColor(remaining: number, total: number): string {
    const percentage = (remaining / total) * 100;
    if (percentage < 20) return '#f44336';
    if (percentage < 50) return '#ff9800';
    return '#4caf50';
  }
}