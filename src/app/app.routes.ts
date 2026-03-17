import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

// Auth
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';

// Backoffice
import { BackofficeLayoutComponent } from './layouts/backoffice-layout/backoffice-layout.component';
import { DashboardComponent } from './features/backoffice/dashboard/dashboard.component';
import { VehicleListComponent } from './features/backoffice/vehicles/vehicle-list.component';
import { ClientListComponent } from './features/backoffice/clients/client-list.component';
import { RentalListComponent } from './features/backoffice/rentals/rental-list.component';
import { InvoiceListComponent } from './features/backoffice/billing/invoice-list.component';
import { ClaimListComponent } from './features/backoffice/claims/claim-list.component';
import { SettingsComponent } from './features/backoffice/settings/settings.component';

// Frontoffice
import { FrontofficeLayoutComponent } from './layouts/frontoffice-layout/frontoffice-layout.component';
import { LandingComponent } from './features/frontoffice/landing/landing.component';
import { SearchComponent } from './features/frontoffice/search/search.component';
import { VehicleDetailComponent } from './features/frontoffice/vehicle-detail/vehicle-detail.component';
import { BookingComponent } from './features/frontoffice/booking/booking.component';
import { AccountComponent } from './features/frontoffice/account/account.component';
import { NotFoundComponent } from './features/frontoffice/not-found/not-found.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // Backoffice (admin)
  {
    path: 'backoffice',
    component: BackofficeLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'vehicles', component: VehicleListComponent },
      { path: 'clients', component: ClientListComponent },
      { path: 'rentals', component: RentalListComponent },
      { path: 'billing', component: InvoiceListComponent },
      { path: 'claims', component: ClaimListComponent },
      { path: 'settings', component: SettingsComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // Frontoffice (public)
  {
    path: '',
    component: FrontofficeLayoutComponent,
    children: [
      { path: '', component: LandingComponent },
      { path: 'search', component: SearchComponent },
      { path: 'vehicles/:id', component: VehicleDetailComponent },
      { path: 'booking', component: BookingComponent },
      { path: 'account', component: AccountComponent },
      { path: 'account/reservations', component: AccountComponent },
      { path: 'account/profile', component: AccountComponent },
      { path: 'account/claims', component: AccountComponent },
      { path: '404', component: NotFoundComponent },
    ]
  },

  { path: '**', redirectTo: '/404' }
];
