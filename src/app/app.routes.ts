import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'client-login',
    loadComponent: () => import('./features/auth/client-login/client-login.component').then(m => m.ClientLoginComponent)
  },
  {
    path: 'client-register',
    loadComponent: () => import('./features/auth/client-register/client-register.component').then(m => m.ClientRegisterComponent)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent)
  },
  {
    path: 'reset-password',
    loadComponent: () => import('./features/auth/reset-password/reset-password.component').then(m => m.ResetPasswordComponent)
  },

  // Backoffice (admin) — all routes require auth, lazy loaded
  {
    path: 'backoffice',
    loadComponent: () => import('./layouts/backoffice-layout/backoffice-layout.component').then(m => m.BackofficeLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/backoffice/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [roleGuard('OWNER', 'ADMIN', 'AGENT')]
      },
      {
        path: 'vehicles',
        loadComponent: () => import('./features/backoffice/vehicles/vehicle-list.component').then(m => m.VehicleListComponent),
        canActivate: [roleGuard('OWNER', 'ADMIN', 'AGENT')]
      },
      {
        path: 'clients',
        loadComponent: () => import('./features/backoffice/clients/client-list.component').then(m => m.ClientListComponent),
        canActivate: [roleGuard('OWNER', 'ADMIN', 'AGENT')]
      },
      {
        path: 'rentals',
        loadComponent: () => import('./features/backoffice/rentals/rental-list.component').then(m => m.RentalListComponent),
        canActivate: [roleGuard('OWNER', 'ADMIN', 'AGENT')]
      },
      {
        path: 'rentals/:id',
        loadComponent: () => import('./features/backoffice/rentals/rental-detail.component').then(m => m.RentalDetailComponent),
        canActivate: [roleGuard('OWNER', 'ADMIN', 'AGENT')]
      },
      {
        path: 'reservations',
        loadComponent: () => import('./features/backoffice/reservations/reservation-list.component').then(m => m.ReservationListComponent),
        canActivate: [roleGuard('OWNER', 'ADMIN', 'AGENT')]
      },
      {
        path: 'billing',
        loadComponent: () => import('./features/backoffice/billing/invoice-list.component').then(m => m.InvoiceListComponent),
        canActivate: [roleGuard('OWNER', 'ADMIN')]
      },
      {
        path: 'claims',
        loadComponent: () => import('./features/backoffice/claims/claim-list.component').then(m => m.ClaimListComponent),
        canActivate: [roleGuard('OWNER', 'ADMIN', 'AGENT')]
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/backoffice/settings/settings.component').then(m => m.SettingsComponent),
        canActivate: [roleGuard('OWNER', 'ADMIN')]
      },
      {
        path: 'subscription',
        loadComponent: () => import('./features/backoffice/subscription/subscription.component').then(m => m.SubscriptionComponent),
        canActivate: [roleGuard('OWNER')]
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // Platform admin (SUPER_ADMIN only), lazy loaded
  {
    path: 'platform',
    loadComponent: () => import('./layouts/platform-layout/platform-layout.component').then(m => m.PlatformLayoutComponent),
    canActivate: [authGuard, roleGuard('SUPER_ADMIN')],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/platform/dashboard/platform-dashboard.component').then(m => m.PlatformDashboardComponent)
      },
      {
        path: 'organisations',
        loadComponent: () => import('./features/platform/organisations/platform-organisations.component').then(m => m.PlatformOrganisationsComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./features/platform/users/platform-users.component').then(m => m.PlatformUsersComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/platform/settings/platform-settings.component').then(m => m.PlatformSettingsComponent)
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // Frontoffice (public + account protected), lazy loaded
  {
    path: '',
    loadComponent: () => import('./layouts/frontoffice-layout/frontoffice-layout.component').then(m => m.FrontofficeLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () => import('./features/frontoffice/landing/landing.component').then(m => m.LandingComponent)
      },
      {
        path: 'search',
        loadComponent: () => import('./features/frontoffice/search/search.component').then(m => m.SearchComponent)
      },
      {
        path: 'vehicles/:id',
        loadComponent: () => import('./features/frontoffice/vehicle-detail/vehicle-detail.component').then(m => m.VehicleDetailComponent)
      },
      {
        path: 'booking',
        loadComponent: () => import('./features/frontoffice/booking/booking.component').then(m => m.BookingComponent)
      },
      {
        path: 'agencies',
        loadComponent: () => import('./features/frontoffice/agencies/agency-list.component').then(m => m.AgencyListComponent)
      },
      {
        path: 'agencies/:id',
        loadComponent: () => import('./features/frontoffice/agencies/agency-detail.component').then(m => m.AgencyDetailComponent)
      },
      {
        path: 'account',
        loadComponent: () => import('./features/frontoffice/account/account.component').then(m => m.AccountComponent),
        canActivate: [authGuard]
      },
      {
        path: 'account/reservations',
        loadComponent: () => import('./features/frontoffice/account/account.component').then(m => m.AccountComponent),
        canActivate: [authGuard]
      },
      {
        path: 'account/profile',
        loadComponent: () => import('./features/frontoffice/account/account.component').then(m => m.AccountComponent),
        canActivate: [authGuard]
      },
      {
        path: 'account/claims',
        loadComponent: () => import('./features/frontoffice/account/account.component').then(m => m.AccountComponent),
        canActivate: [authGuard]
      },
      {
        path: '404',
        loadComponent: () => import('./features/frontoffice/not-found/not-found.component').then(m => m.NotFoundComponent)
      }
    ]
  },

  { path: '**', redirectTo: '/404' }
];
