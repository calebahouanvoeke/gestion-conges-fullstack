import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';

import { UserService } from '../../../core/services/user.service';
import { User } from '../../../shared/models/user.model';

@Component({
  selector: 'app-users-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatChipsModule
  ],
  templateUrl: './users-management.component.html',
  styleUrls: ['./users-management.component.css']
})
export class UsersManagementComponent implements OnInit {
  users: User[] = [];
  managers: User[] = [];
  loading = true;
  selectedUser: User | null = null;
  userForm!: FormGroup;
  isEditing = false;
  showForm = false;

  roles = [
    { value: 'EMPLOYEE', label: 'Employé' },
    { value: 'MANAGER', label: 'Manager' },
    { value: 'ADMIN', label: 'Administrateur' }
  ];

  displayedColumns: string[] = ['avatar', 'name', 'email', 'role', 'manager', 'actions'];

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadUsers();
  }

  initForm(): void {
    this.userForm = this.fb.group({
      id: [null],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.minLength(6)]],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      role: ['EMPLOYEE', Validators.required],
      managerId: [null]
    });
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.managers = users.filter(u => u.role === 'MANAGER' || u.role === 'ADMIN');
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.loading = false;
        this.snackBar.open('Erreur lors du chargement des utilisateurs', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  openCreateForm(): void {
    this.isEditing = false;
    this.showForm = true;
    this.userForm.reset({ role: 'EMPLOYEE' });
    this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.userForm.get('password')?.updateValueAndValidity();
  }

  openEditForm(user: User): void {
    this.isEditing = true;
    this.showForm = true;
    this.selectedUser = user;
    
    this.userForm.patchValue({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      managerId: user.managerId
    });
    
    // Mot de passe optionnel en édition
    this.userForm.get('password')?.clearValidators();
    this.userForm.get('password')?.updateValueAndValidity();
  }

  cancelForm(): void {
    this.showForm = false;
    this.selectedUser = null;
    this.userForm.reset();
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.snackBar.open('Veuillez corriger les erreurs du formulaire', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const userData = this.userForm.value;
    
    // Retirer le mot de passe s'il est vide en édition
    if (this.isEditing && !userData.password) {
      delete userData.password;
    }

    if (this.isEditing) {
      this.updateUser(userData);
    } else {
      this.createUser(userData);
    }
  }

  createUser(userData: any): void {
    this.loading = true;
    this.userService.createUser(userData).subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open('✅ Utilisateur créé avec succès', 'Fermer', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.cancelForm();
        this.loadUsers();
      },
      error: (error) => {
        this.loading = false;
        const message = error.error?.message || 'Erreur lors de la création';
        this.snackBar.open('❌ ' + message, 'Fermer', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  updateUser(userData: any): void {
    this.loading = true;
    const userId = userData.id;
    delete userData.id;

    this.userService.updateUser(userId, userData).subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open('✅ Utilisateur modifié avec succès', 'Fermer', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.cancelForm();
        this.loadUsers();
      },
      error: (error) => {
        this.loading = false;
        const message = error.error?.message || 'Erreur lors de la modification';
        this.snackBar.open('❌ ' + message, 'Fermer', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  deleteUser(user: User): void {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer ${user.firstName} ${user.lastName} ?`)) {
      return;
    }

    this.loading = true;
    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open('✅ Utilisateur supprimé', 'Fermer', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.loadUsers();
      },
      error: (error) => {
        this.loading = false;
        const message = error.error?.message || 'Erreur lors de la suppression';
        this.snackBar.open('❌ ' + message, 'Fermer', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  getRoleLabel(role: string): string {
    const roleObj = this.roles.find(r => r.value === role);
    return roleObj ? roleObj.label : role;
  }

  getRoleClass(role: string): string {
    const classes: { [key: string]: string } = {
      'ADMIN': 'role-admin',
      'MANAGER': 'role-manager',
      'EMPLOYEE': 'role-employee'
    };
    return classes[role] || '';
  }

  getManagerName(managerId?: string): string {
    if (!managerId) return '-';
    const manager = this.managers.find(m => m.id === managerId);
    return manager ? `${manager.firstName} ${manager.lastName}` : '-';
  }

  getUserInitials(user: User): string {
    return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`;
  }


  onRoleChange(): void {
  const selectedRole = this.userForm.get('role')?.value;
  
  // Si Admin, pas de manager possible
  if (selectedRole === 'ADMIN') {
    this.userForm.get('managerId')?.setValue(null);
  }
}

isManagerFieldDisabled(): boolean {
  const selectedRole = this.userForm.get('role')?.value;
  return selectedRole === 'ADMIN';
}

getAvailableManagers(): User[] {
  const selectedRole = this.userForm.get('role')?.value;
  
  if (selectedRole === 'EMPLOYEE') {
    // Les employés peuvent avoir un Manager ou Admin comme manager
    return this.managers.filter(m => m.role === 'MANAGER' || m.role === 'ADMIN');
  } else if (selectedRole === 'MANAGER') {
    // Les managers peuvent avoir seulement un Admin comme manager
    return this.managers.filter(m => m.role === 'ADMIN');
  }
  
  return [];
}

getManagerLabel(): string {
  const selectedRole = this.userForm.get('role')?.value;
  
  if (selectedRole === 'ADMIN') {
    return 'Non applicable';
  } else if (selectedRole === 'MANAGER') {
    return 'Obligatoire - Admin uniquement';
  }
  return 'Optionnel';
}

getManagerHint(): string {
  const selectedRole = this.userForm.get('role')?.value;
  
  if (selectedRole === 'ADMIN') {
    return 'Les administrateurs n\'ont pas de manager';
  } else if (selectedRole === 'MANAGER') {
    return 'Un manager doit être rattaché à un administrateur pour ses propres demandes';
  }
  return 'Sélectionnez le manager de cet employé';
}
}