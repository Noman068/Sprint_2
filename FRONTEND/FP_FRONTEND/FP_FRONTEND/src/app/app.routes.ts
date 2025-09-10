import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./components/auth/login/login.component').then(m => m.LoginComponent) },
  { path: 'signup', loadComponent: () => import('./components/auth/signup/signup.component').then(m => m.SignupComponent) },
  { 
    path: 'dashboard', 
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [AuthGuard]
  },
  { 
    path: 'patient-management', 
    loadComponent: () => import('./components/patient/patient-management/patient-management.component').then(m => m.PatientManagementComponent),
    canActivate: [AuthGuard]
  },
  { 
    path: 'patient-search', 
    loadComponent: () => import('./components/patient/patient-search/patient-search.component').then(m => m.PatientSearchComponent),
    canActivate: [AuthGuard]
  },
  {path: 'provider-management', loadComponent: () => import('./components/provider/provider-management/provider-management.component').then(m => m.ProviderManagementComponent),
   canActivate: [AuthGuard]
  },
  {path: 'provider-search', loadComponent: () => import('./components/provider/provider-search/provider-search.component').then(m => m.ProviderSearchComponent),
   canActivate: [AuthGuard]
  },
  { path: '**', redirectTo: '/login' }
];
