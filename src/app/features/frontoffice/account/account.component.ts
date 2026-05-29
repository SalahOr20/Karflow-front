import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { LucideAngularModule, CalendarDays, User, AlertTriangle, Car, MapPin, Clock, X, Plus, ChevronRight, Save, Ban, FileText } from 'lucide-angular';
import { ApiService } from '../../../core/services/api.service';
import { TokenService } from '../../../core/services/token.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { RENTAL_STATUS } from '../../../shared/enums';

interface Reservation {
  id: string; startDate: string; endDate: string;
  estimatedAmount: number; status: string; vehicleModelName: string;
  vehicleLicensePlate: string; cancellationReason: string | null; createdAt: string;
}

interface Rental {
  id: string; startDate: string; endDate: string; actualReturnDate: string | null;
  totalAmount: number; status: string; vehicleLicensePlate: string; vehicleModelName: string;
  clientFullName: string; insuranceName: string | null;
}

interface ClientProfile {
  id: string; firstName: string; lastName: string; email: string; phone: string;
  cin: string; licenseNumber: string; address: string;
}

interface Claim {
  id: string; subject: string; description: string; status: string;
  priority: string; clientFullName: string; createdAt: string;
}

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, DatePipe, DecimalPipe, StatusBadgeComponent, LucideAngularModule],
  template: `
    <div class="pt-24 pb-20 min-h-screen bg-slate-50">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Header -->
        <div class="mb-8">
          <h1 class="text-3xl font-extrabold text-slate-900">Mon compte</h1>
          <p class="text-sm text-slate-400 mt-1">Gerez vos reservations et votre profil</p>
        </div>

        <!-- Tabs -->
        <div class="flex gap-1 bg-white rounded-xl border border-slate-200 p-1 mb-8 overflow-x-auto">
          @for (tab of tabs; track tab.key) {
            <button (click)="activeTab.set(tab.key); onTabChange(tab.key)"
                    class="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 whitespace-nowrap"
                    [class]="activeTab() === tab.key ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'">
              <lucide-icon [img]="tab.icon" [size]="16"></lucide-icon>
              {{ tab.label }}
            </button>
          }
        </div>

        <!-- TAB: Reservations -->
        @if (activeTab() === 'reservations') {
          <div style="animation: fo-fade-in 0.3s ease-out both;">
            <!-- Filter -->
            <div class="flex gap-2 mb-6 flex-wrap">
              @for (f of reservationFilters; track f.value) {
                <button (click)="reservationFilter.set(f.value); loadReservations()"
                        class="px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200"
                        [class]="reservationFilter() === f.value ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-slate-500 border border-slate-200'">
                  {{ f.label }}
                </button>
              }
            </div>

            @if (reservations().length) {
              <div class="space-y-4">
                @for (r of reservations(); track r.id) {
                  <div class="bg-white rounded-2xl border border-slate-100 p-5 fo-card-hover">
                    <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div class="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                        <lucide-icon [img]="CarIcon" [size]="24" class="text-blue-500"></lucide-icon>
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-bold text-slate-800">{{ r.vehicleModelName }}</p>
                        <p class="text-xs text-slate-400 mt-0.5">
                          <span class="font-mono bg-slate-100 px-1.5 py-0.5 rounded">{{ r.vehicleLicensePlate }}</span>
                        </p>
                        <div class="flex items-center gap-3 mt-2 text-xs text-slate-400">
                          <span class="flex items-center gap-1"><lucide-icon [img]="CalendarIcon" [size]="12"></lucide-icon> {{ r.startDate }} → {{ r.endDate }}</span>
                        </div>
                      </div>
                      <div class="flex items-center gap-3 shrink-0">
                        <div class="text-right">
                          <p class="text-lg font-extrabold text-slate-800">{{ r.estimatedAmount | number:'1.2-2' }} <span class="text-xs font-normal text-slate-400">MAD</span></p>
                        </div>
                        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-wide uppercase"
                              [class]="reservationBadgeClass(r.status)">
                          <span class="w-1.5 h-1.5 rounded-full" [class]="reservationDotClass(r.status)"></span>
                          {{ reservationStatusLabel(r.status) }}
                        </span>
                      </div>
                    </div>
                    <!-- Cancel button for PENDING/CONFIRMED -->
                    @if (r.status === 'PENDING' || r.status === 'CONFIRMED') {
                      <div class="flex justify-end mt-3 pt-3 border-t border-slate-50">
                        <button (click)="cancelReservation(r.id)"
                                class="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 transition-colors">
                          <lucide-icon [img]="BanIcon" [size]="14"></lucide-icon> Annuler la reservation
                        </button>
                      </div>
                    }
                  </div>
                }
              </div>
            } @else {
              <div class="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-16">
                <div class="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                  <lucide-icon [img]="CalendarIcon" [size]="28" class="text-slate-300"></lucide-icon>
                </div>
                <p class="text-lg font-semibold text-slate-400">Aucune reservation</p>
                <a routerLink="/search" class="mt-4 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl btn-press">
                  Trouver un vehicule
                </a>
              </div>
            }
          </div>
        }

        <!-- TAB: Rentals -->
        @if (activeTab() === 'rentals') {
          <div style="animation: fo-fade-in 0.3s ease-out both;">
            <div class="flex gap-2 mb-6 flex-wrap">
              @for (f of rentalFilters; track f.value) {
                <button (click)="rentalFilter.set(f.value); loadRentals()"
                        class="px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200"
                        [class]="rentalFilter() === f.value ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-slate-500 border border-slate-200'">
                  {{ f.label }}
                </button>
              }
            </div>

            @if (rentals().length) {
              <div class="space-y-4">
                @for (r of rentals(); track r.id) {
                  <div class="bg-white rounded-2xl border border-slate-100 p-5 fo-card-hover">
                    <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div class="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                        <lucide-icon [img]="FileTextIcon" [size]="24" class="text-emerald-500"></lucide-icon>
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-bold text-slate-800">{{ r.vehicleModelName }}</p>
                        <p class="text-xs text-slate-400 mt-0.5">
                          <span class="font-mono bg-slate-100 px-1.5 py-0.5 rounded">{{ r.vehicleLicensePlate }}</span>
                        </p>
                        <div class="flex items-center gap-3 mt-2 text-xs text-slate-400">
                          <span class="flex items-center gap-1"><lucide-icon [img]="CalendarIcon" [size]="12"></lucide-icon> {{ r.startDate }} → {{ r.actualReturnDate || r.endDate }}</span>
                        </div>
                      </div>
                      <div class="flex items-center gap-3 shrink-0">
                        <div class="text-right">
                          <p class="text-lg font-extrabold text-slate-800">{{ r.totalAmount | number:'1.2-2' }} <span class="text-xs font-normal text-slate-400">MAD</span></p>
                        </div>
                        <app-status-badge [status]="r.status" />
                      </div>
                    </div>
                  </div>
                }
              </div>
            } @else {
              <div class="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-16">
                <div class="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                  <lucide-icon [img]="FileTextIcon" [size]="28" class="text-slate-300"></lucide-icon>
                </div>
                <p class="text-lg font-semibold text-slate-400">Aucune location</p>
              </div>
            }
          </div>
        }

        <!-- TAB: Profile -->
        @if (activeTab() === 'profile') {
          <div class="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8" style="animation: fo-fade-in 0.3s ease-out both;">
            <h2 class="text-xl font-bold text-slate-900 mb-6">Informations personnelles</h2>
            <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="space-y-4">
              <div class="flex items-center gap-4 mb-6">
                <div class="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-xl font-bold">
                  {{ profileInitial() }}
                </div>
                <div>
                  <p class="text-lg font-bold text-slate-800">{{ profileForm.get('firstName')?.value }} {{ profileForm.get('lastName')?.value }}</p>
                  <p class="text-sm text-slate-400">{{ profileForm.get('email')?.value }}</p>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Prenom</label>
                  <input type="text" formControlName="firstName" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                </div>
                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Nom</label>
                  <input type="text" formControlName="lastName" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Email</label>
                  <input type="email" formControlName="email" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                </div>
                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Telephone</label>
                  <input type="tel" formControlName="phone" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">CIN</label>
                  <input type="text" formControlName="cin" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                </div>
                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Adresse</label>
                  <input type="text" formControlName="address" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                </div>
              </div>

              @if (profileError()) {
                <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">{{ profileError() }}</div>
              }
              @if (profileSuccess()) {
                <div class="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-600">{{ profileSuccess() }}</div>
              }

              <div class="flex justify-end pt-4">
                <button type="submit" [disabled]="profileSaving() || profileForm.pristine"
                        class="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl shadow-md shadow-blue-500/20 btn-press disabled:opacity-50 disabled:cursor-not-allowed">
                  <lucide-icon [img]="SaveIcon" [size]="16"></lucide-icon>
                  {{ profileSaving() ? 'Enregistrement...' : 'Enregistrer' }}
                </button>
              </div>
            </form>
          </div>
        }

        <!-- TAB: Claims -->
        @if (activeTab() === 'claims') {
          <div style="animation: fo-fade-in 0.3s ease-out both;">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-bold text-slate-900">Mes reclamations</h2>
              <button (click)="showClaimModal.set(true); loadRentalsForClaims()" class="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl btn-press">
                <lucide-icon [img]="PlusIcon" [size]="16"></lucide-icon> Nouvelle
              </button>
            </div>

            @if (claims().length) {
              <div class="space-y-3">
                @for (c of claims(); track c.id) {
                  <div class="bg-white rounded-2xl border border-slate-100 p-5 fo-card-hover">
                    <div class="flex items-start justify-between">
                      <div class="flex gap-3">
                        <div class="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                          <lucide-icon [img]="AlertTriangleIcon" [size]="18" class="text-amber-500"></lucide-icon>
                        </div>
                        <div>
                          <h3 class="text-sm font-bold text-slate-800">{{ c.subject }}</h3>
                          <p class="text-xs text-slate-400 mt-1">{{ c.createdAt | date:'dd/MM/yyyy' }}</p>
                          @if (c.description) { <p class="text-sm text-slate-500 mt-2 line-clamp-2">{{ c.description }}</p> }
                        </div>
                      </div>
                      <div class="flex gap-2 shrink-0 ml-4">
                        <app-status-badge [status]="c.priority" />
                        <app-status-badge [status]="c.status" />
                      </div>
                    </div>
                  </div>
                }
              </div>
            } @else {
              <div class="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-16">
                <div class="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                  <lucide-icon [img]="AlertTriangleIcon" [size]="28" class="text-slate-300"></lucide-icon>
                </div>
                <p class="text-lg font-semibold text-slate-400">Aucune reclamation</p>
              </div>
            }
          </div>

          <!-- Claim Modal -->
          @if (showClaimModal()) {
            <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div class="absolute inset-0 bg-black/40 modal-backdrop" (click)="showClaimModal.set(false)"></div>
              <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg modal-panel">
                <div class="flex items-center justify-between p-6 border-b border-slate-100">
                  <h2 class="text-lg font-bold text-slate-800">Nouvelle reclamation</h2>
                  <button (click)="showClaimModal.set(false)" class="p-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100">
                    <lucide-icon [img]="XIcon" [size]="18"></lucide-icon>
                  </button>
                </div>
                <form [formGroup]="claimForm" class="p-6 space-y-4">
                  @if (claimError()) {
                    <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">{{ claimError() }}</div>
                  }
                  <div>
                    <label class="block text-xs font-bold text-slate-400 mb-1.5">Location associee</label>
                    <select formControlName="rentalId" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none">
                      <option value="">-- Aucune --</option>
                      @for (r of claimRentalOptions(); track r.id) {
                        <option [value]="r.id">{{ r.vehicleModelName }} ({{ r.startDate }} → {{ r.endDate }})</option>
                      }
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-400 mb-1.5">Sujet *</label>
                    <input type="text" formControlName="subject" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500"
                           [class.border-rose-400]="claimForm.get('subject')?.touched && claimForm.get('subject')?.invalid" />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-400 mb-1.5">Priorite</label>
                    <select formControlName="priority" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none">
                      <option value="LOW">Basse</option>
                      <option value="MEDIUM">Moyenne</option>
                      <option value="HIGH">Haute</option>
                      <option value="URGENT">Urgente</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-400 mb-1.5">Description</label>
                    <textarea formControlName="description" rows="4" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none resize-none focus:border-blue-500"></textarea>
                  </div>
                </form>
                <div class="flex justify-end gap-3 p-6 border-t border-slate-100">
                  <button (click)="showClaimModal.set(false)" class="px-5 py-2.5 text-sm font-semibold text-slate-500 bg-slate-100 rounded-xl">Annuler</button>
                  <button (click)="submitClaim()" [disabled]="claimSaving()" class="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl btn-press disabled:opacity-50">
                    {{ claimSaving() ? 'Envoi...' : 'Envoyer' }}
                  </button>
                </div>
              </div>
            </div>
          }
        }
      </div>
    </div>
  `
})
export class AccountComponent implements OnInit {
  private api = inject(ApiService);
  private tokenService = inject(TokenService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  CalendarIcon = CalendarDays; UserIcon = User; AlertTriangleIcon = AlertTriangle;
  CarIcon = Car; MapPinIcon = MapPin; ClockIcon = Clock; XIcon = X; PlusIcon = Plus;
  ChevronRightIcon = ChevronRight; SaveIcon = Save; BanIcon = Ban; FileTextIcon = FileText;

  RENTAL_STATUS = RENTAL_STATUS;

  tabs = [
    { key: 'reservations', label: 'Mes reservations', icon: CalendarDays },
    { key: 'rentals', label: 'Mes locations', icon: FileText },
    { key: 'profile', label: 'Profil', icon: User },
    { key: 'claims', label: 'Reclamations', icon: AlertTriangle }
  ];

  activeTab = signal('reservations');
  reservations = signal<Reservation[]>([]);
  rentals = signal<Rental[]>([]);
  claims = signal<Claim[]>([]);
  reservationFilter = signal<string | null>(null);
  rentalFilter = signal<string | null>(null);

  // Profile form
  profileForm: FormGroup = this.fb.group({
    firstName: [''],
    lastName: [''],
    email: ['', [Validators.email]],
    phone: [''],
    cin: [''],
    address: ['']
  });
  profileSaving = signal(false);
  profileError = signal('');
  profileSuccess = signal('');

  // Claim form
  showClaimModal = signal(false);
  claimSaving = signal(false);
  claimError = signal('');
  claimRentalOptions = signal<Rental[]>([]);
  claimForm: FormGroup = this.fb.group({
    rentalId: [''],
    subject: ['', Validators.required],
    description: [''],
    priority: ['MEDIUM']
  });

  reservationFilters = [
    { value: null, label: 'Toutes' },
    { value: 'PENDING', label: 'En attente' },
    { value: 'CONFIRMED', label: 'Confirmees' },
    { value: 'CANCELLED', label: 'Annulees' },
    { value: 'CONVERTED', label: 'Converties' }
  ];

  rentalFilters = [
    { value: null, label: 'Toutes' },
    { value: 'ACTIVE', label: 'Actives' },
    { value: 'RESERVED', label: 'A venir' },
    { value: 'RETURNED', label: 'Passees' },
    { value: 'CANCELLED', label: 'Annulees' }
  ];

  ngOnInit(): void {
    if (!this.tokenService.isLoggedIn()) {
      this.router.navigate(['/client-login']);
      return;
    }

    // Check URL for initial tab
    const url = this.router.url;
    if (url.includes('profile')) this.activeTab.set('profile');
    else if (url.includes('claims')) this.activeTab.set('claims');
    else if (url.includes('reservations')) this.activeTab.set('reservations');

    this.loadReservations();
    this.loadProfile();
    this.loadClaims();
  }

  onTabChange(tab: string): void {
    if (tab === 'rentals' && !this.rentals().length) {
      this.loadRentals();
    }
  }

  // --- Reservation status badge helpers ---
  reservationBadgeClass(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'bg-amber-50 text-amber-700',
      CONFIRMED: 'bg-blue-50 text-blue-700',
      CANCELLED: 'bg-slate-50 text-slate-600',
      CONVERTED: 'bg-emerald-50 text-emerald-700'
    };
    return map[status] || 'bg-slate-50 text-slate-600';
  }

  reservationDotClass(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'bg-amber-500',
      CONFIRMED: 'bg-blue-500',
      CANCELLED: 'bg-slate-400',
      CONVERTED: 'bg-emerald-500'
    };
    return map[status] || 'bg-slate-400';
  }

  reservationStatusLabel(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'En attente', CONFIRMED: 'Confirmee', CANCELLED: 'Annulee', CONVERTED: 'Convertie'
    };
    return map[status] || status;
  }

  profileInitial(): string {
    const fn = this.profileForm.get('firstName')?.value || '';
    const ln = this.profileForm.get('lastName')?.value || '';
    return ((fn[0] || '') + (ln[0] || '')).toUpperCase() || 'U';
  }

  // --- Data loading ---
  loadReservations(): void {
    const params: any = {};
    if (this.reservationFilter()) params.status = this.reservationFilter();
    this.api.getPage<Reservation>('/client/reservations', 0, 50, params).subscribe({
      next: res => this.reservations.set(res.content),
      error: () => {}
    });
  }

  loadRentals(): void {
    const params: any = {};
    if (this.rentalFilter()) params.status = this.rentalFilter();
    this.api.getPage<Rental>('/client/rentals', 0, 50, params).subscribe({
      next: res => this.rentals.set(res.content),
      error: () => {}
    });
  }

  private loadProfile(): void {
    this.api.get<ClientProfile>('/client/profile').subscribe({
      next: profile => {
        this.profileForm.patchValue({
          firstName: profile.firstName || '',
          lastName: profile.lastName || '',
          email: profile.email || '',
          phone: profile.phone || '',
          cin: profile.cin || '',
          address: profile.address || ''
        });
        this.profileForm.markAsPristine();
      },
      error: () => {}
    });
  }

  private loadClaims(): void {
    this.api.getPage<Claim>('/client/claims', 0, 50).subscribe({
      next: res => this.claims.set(res.content),
      error: () => {}
    });
  }

  loadRentalsForClaims(): void {
    this.api.getPage<Rental>('/client/rentals', 0, 100).subscribe({
      next: res => this.claimRentalOptions.set(res.content),
      error: () => {}
    });
  }

  cancelReservation(id: string): void {
    if (!confirm('Voulez-vous vraiment annuler cette reservation ?')) return;
    this.api.patch<any>(`/client/reservations/${id}/cancel`).subscribe({
      next: () => this.loadReservations(),
      error: () => {}
    });
  }

  saveProfile(): void {
    if (this.profileForm.invalid || this.profileForm.pristine) return;
    this.profileSaving.set(true);
    this.profileError.set('');
    this.profileSuccess.set('');

    const payload = this.profileForm.getRawValue();

    this.api.put<any>('/client/profile', payload).subscribe({
      next: () => {
        this.profileSaving.set(false);
        this.profileSuccess.set('Profil mis a jour avec succes.');
        this.profileForm.markAsPristine();
      },
      error: (err: any) => {
        this.profileSaving.set(false);
        this.profileError.set(err?.error?.message || err?.message || 'Erreur lors de la mise a jour.');
      }
    });
  }

  submitClaim(): void {
    this.claimForm.markAllAsTouched();
    if (this.claimForm.invalid) {
      this.claimError.set('Le sujet est obligatoire.');
      return;
    }
    this.claimSaving.set(true);
    this.claimError.set('');

    const payload = this.claimForm.getRawValue();
    if (!payload.rentalId) delete payload.rentalId;

    this.api.post<Claim>('/client/claims', payload).subscribe({
      next: () => {
        this.claimSaving.set(false);
        this.showClaimModal.set(false);
        this.claimForm.reset({ rentalId: '', subject: '', description: '', priority: 'MEDIUM' });
        this.loadClaims();
      },
      error: (err: any) => {
        this.claimSaving.set(false);
        this.claimError.set(err?.error?.message || err?.message || 'Erreur lors de l\'envoi.');
      }
    });
  }
}
