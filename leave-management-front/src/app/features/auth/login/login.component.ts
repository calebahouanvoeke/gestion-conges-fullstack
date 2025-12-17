import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  errorMessage = '';
  returnUrl = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar 
  ) {}

  ngOnInit(): void {
  this.loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/employee/dashboard'; 


}

 onSubmit(): void {
  if (this.loginForm.invalid) {
    return;
  }

  this.loading = true;
  this.errorMessage = '';

  this.authService.login(this.loginForm.value).subscribe({
    next: (response) => {
      this.loading = false;
      
      this.snackBar.open('Connexion réussie ! Bienvenue 👋', 'Fermer', {
        duration: 3000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['success-snackbar']
      });

      const user = this.authService.getCurrentUser();
      
      // Navigation avec replaceUrl pour ne pas garder la page login dans l'historique
      setTimeout(() => {
        if (user?.role === 'ADMIN') {
          this.router.navigate(['/admin/dashboard'], { replaceUrl: true });
        } else if (user?.role === 'MANAGER') {
          this.router.navigate(['/manager/dashboard'], { replaceUrl: true });
        } else {
          this.router.navigate(['/employee/dashboard'], { replaceUrl: true });
        }
      }, 500); // Petit délai pour que le snackbar s'affiche
    },
    error: (error) => {
      this.loading = false;
      this.errorMessage = 'Email ou mot de passe incorrect';
      
      this.snackBar.open('❌ Échec de connexion. Vérifiez vos identifiants.', 'Fermer', {
        duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
      
      console.error('Login error:', error);
    }
  });
}

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }
}