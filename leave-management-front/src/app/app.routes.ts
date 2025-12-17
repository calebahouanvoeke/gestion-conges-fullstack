import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'employee/dashboard',
    loadComponent: () => import('./features/employee/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['EMPLOYEE', 'MANAGER', 'ADMIN'] }
  },
  {
    path: 'employee/new-request',
    loadComponent: () => import('./features/employee/new-request/new-request.component').then(m => m.NewRequestComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['EMPLOYEE', 'MANAGER', 'ADMIN'] }
  },
  // NOUVELLE ROUTE : Édition (utilise le même composant que new-request)
  {
    path: 'employee/edit-request/:id',
    loadComponent: () => import('./features/employee/new-request/new-request.component').then(m => m.NewRequestComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['EMPLOYEE', 'MANAGER', 'ADMIN'] }
  },
  {
    path: 'employee/my-requests',
    loadComponent: () => import('./features/employee/my-requests/my-requests.component').then(m => m.MyRequestsComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['EMPLOYEE', 'MANAGER', 'ADMIN'] }
  },
  {
    path: 'manager/dashboard',
    loadComponent: () => import('./features/manager/dashboard/dashboard.component').then(m => m.ManagerDashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['MANAGER', 'ADMIN'] }
  },
  {
    path: 'manager/pending-requests',
    loadComponent: () => import('./features/manager/pending-requests/pending-requests.component').then(m => m.PendingRequestsComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['MANAGER', 'ADMIN'] }
  },
  {
    path: 'manager/team',
    loadComponent: () => import('./features/manager/team/team.component').then(m => m.TeamComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['MANAGER', 'ADMIN'] }
  },
  {
    path: 'admin/users',
    loadComponent: () => import('./features/admin/users-management/users-management.component').then(m => m.UsersManagementComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] }
  },
  {
    path: 'admin/balances',
    loadComponent: () => import('./features/admin/balance-management/balance-management.component').then(m => m.BalanceManagementComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] }
  },
  {
    path: 'admin/dashboard',
    redirectTo: 'admin/users',
    pathMatch: 'full'
  },
  {
    path: 'profile',
    loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent),
    canActivate: [authGuard]
  },
  {
    path: 'manager/calendar',
    loadComponent: () => import('./features/manager/team-calendar/team-calendar.component').then(m => m.TeamCalendarComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['MANAGER', 'ADMIN'] }
  },
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: '/login'
  }
];