import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';

import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { LeaveBalanceService } from '../../core/services/leave-balance.service';
import { LeaveRequestService } from '../../core/services/leave-request.service';
import { User } from '../../shared/models/user.model';
import { LeaveBalance } from '../../shared/models/leave-balance.model';
import { LeaveRequest, LEAVE_TYPE_LABELS, LEAVE_STATUS_LABELS } from '../../shared/models/leave-request.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatTabsModule
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  currentUser: User | null = null;
  profileForm!: FormGroup;
  passwordForm!: FormGroup;
  balance: LeaveBalance | null = null;
  requests: LeaveRequest[] = [];
  loading = false;

  leaveTypeLabels = LEAVE_TYPE_LABELS;
  leaveStatusLabels = LEAVE_STATUS_LABELS;

  stats = {
    totalRequests: 0,
    approved: 0,
    pending: 0,
    rejected: 0
  };

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private userService: UserService,
    private leaveBalanceService: LeaveBalanceService,
    private leaveRequestService: LeaveRequestService,
    private snackBar: MatSnackBar
  ) {}

ngOnInit(): void {
  this.currentUser = this.authService.getCurrentUser();
  
  console.log('Current user in profile:', this.currentUser); // DEBUG
  
  if (!this.currentUser) {
    // Si pas de user, recharger depuis le service
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.initForms();
    });
  } else {
    this.initForms();
  }
  
  this.loadProfileData();
}

initForms(): void {
  // Attendre que currentUser soit bien chargé
  if (!this.currentUser) {
    this.currentUser = this.authService.getCurrentUser();
  }
  
  console.log('Init forms avec user:', this.currentUser); // DEBUG
  
  this.profileForm = this.fb.group({
    firstName: [this.currentUser?.firstName || '', Validators.required],
    lastName: [this.currentUser?.lastName || '', Validators.required],
    email: [{ value: this.currentUser?.email || '', disabled: true }]
  });

  this.passwordForm = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required]
  }, { validators: this.passwordMatchValidator });
}

  passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const newPassword = group.get('newPassword')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { passwordMismatch: true };
  }

  loadProfileData(): void {
    if (!this.currentUser) return;

    // Charger le solde
    this.leaveBalanceService.getMyBalance().subscribe({
      next: (balance) => {
        this.balance = balance;
      },
      error: (error) => console.error('Error loading balance:', error)
    });

    // Charger les demandes et calculer les stats
    this.leaveRequestService.getMyRequests().subscribe({
      next: (requests) => {
        this.requests = requests;
        this.calculateStats();
      },
      error: (error) => console.error('Error loading requests:', error)
    });
  }

  calculateStats(): void {
    this.stats.totalRequests = this.requests.length;
    this.stats.approved = this.requests.filter(r => r.status === 'VALIDEE').length;
    this.stats.pending = this.requests.filter(r => r.status === 'EN_ATTENTE').length;
    this.stats.rejected = this.requests.filter(r => r.status === 'REJETEE').length;
  }

updateProfile(): void {
  if (this.profileForm.invalid) {
    this.snackBar.open('Formulaire invalide', 'Fermer', {
      duration: 3000,
      panelClass: ['error-snackbar']
    });
    return;
  }

  this.loading = true;
  const userData = {
    firstName: this.profileForm.value.firstName,
    lastName: this.profileForm.value.lastName
  };

  this.userService.updateMyProfile(userData).subscribe({
    next: (updatedUser) => {
      this.loading = false;
      this.snackBar.open('✅ Profil mis à jour avec succès', 'Fermer', {
        duration: 3000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['success-snackbar']
      });
      
      // Mettre à jour le currentUser local ET le localStorage
      if (this.currentUser) {
        this.currentUser.firstName = updatedUser.firstName;
        this.currentUser.lastName = updatedUser.lastName;
        
        // Sauvegarder dans localStorage
        localStorage.setItem('current_user', JSON.stringify(this.currentUser));
        
        // Mettre à jour le BehaviorSubject dans AuthService
        this.authService.updateCurrentUser(this.currentUser);
        
        // Marquer le formulaire comme pristine pour désactiver le bouton
        this.profileForm.markAsPristine();
      }
    },
    error: (error) => {
      this.loading = false;
      const message = error.error?.message || 'Erreur lors de la mise à jour';
      this.snackBar.open('❌ ' + message, 'Fermer', {
        duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
    }
  });
}

changePassword(): void {
  if (this.passwordForm.invalid) {
    if (this.passwordForm.hasError('passwordMismatch')) {
      this.snackBar.open('❌ Les mots de passe ne correspondent pas', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
    } else {
      this.snackBar.open('❌ Veuillez remplir tous les champs', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
    }
    return;
  }

  this.loading = true;
  
  const passwordData = {
    currentPassword: this.passwordForm.value.currentPassword,
    newPassword: this.passwordForm.value.newPassword
  };

  this.userService.changePassword(passwordData).subscribe({
    next: () => {
      this.loading = false;
      
      // NOTIFICATION DE SUCCÈS
      this.snackBar.open('✅ Mot de passe modifié avec succès !', 'Fermer', {
        duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['success-snackbar']
      });
      
      // RÉINITIALISER LE FORMULAIRE ET SUPPRIMER LES ERREURS
      this.passwordForm.reset();
      Object.keys(this.passwordForm.controls).forEach(key => {
        this.passwordForm.get(key)?.setErrors(null);
      });
    },
    error: (error) => {
      this.loading = false;
      const message = error.error?.message || 'Erreur lors du changement de mot de passe';
      this.snackBar.open('❌ ' + message, 'Fermer', {
        duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
    }
  });
}


getUserInitials(): string {
  if (!this.currentUser || !this.currentUser.firstName || !this.currentUser.lastName) {
    return '??';
  }
  return `${this.currentUser.firstName.charAt(0).toUpperCase()}${this.currentUser.lastName.charAt(0).toUpperCase()}`;
}

  getBalancePercentage(used: number, total: number): number {
    return total > 0 ? (used / total) * 100 : 0;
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

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', { 
      day: '2-digit', 
      month: 'long', 
      year: 'numeric' 
    });
  }
}