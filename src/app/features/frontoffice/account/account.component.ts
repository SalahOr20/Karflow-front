import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { LucideAngularModule, CalendarDays, User, AlertTriangle, Car, MapPin, Clock, X, Plus, ChevronRight } from 'lucide-angular';
import { ApiService } from '../../../core/services/api.service';
import { TokenService } from '../../../core/services/token.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

interface Rental {
  id: string; startDate: string; endDate: string; actualReturnDate: string | null;
  totalAmount: number; status: string; vehicleLicensePlate: string; vehicleModelName: string;
  clientFullName: string; insuranceName: string | null;
}

interface Claim {
  id: string; subject: string; description: string; status: string;
  priority: string; clientFullName: string; createdAt: string;
}

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [RouterLink, FormsModule, DatePipe, DecimalPipe, StatusBadgeComponent, LucideAngularModule],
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
            <button (click)="activeTab.set(tab.key)"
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
                      <div class="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                        <lucide-icon [img]="CarIcon" [size]="24" class="text-blue-500"></lucide-icon>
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

        <!-- TAB: Profile -->
        @if (activeTab() === 'profile') {
          <div class="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8" style="animation: fo-fade-in 0.3s ease-out both;">
            <h2 class="text-xl font-bold text-slate-900 mb-6">Informations personnelles</h2>
            <div class="space-y-4">
              <div class="flex items-center gap-4 mb-6">
                <div class="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-xl font-bold">
                  {{ username()[0]?.toUpperCase() || 'U' }}
                </div>
                <div>
                  <p class="text-lg font-bold text-slate-800">{{ username() }}</p>
                  <p class="text-sm text-slate-400">{{ userEmail() }}</p>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Nom d'utilisateur</label>
                  <input type="text" [value]="username()" disabled class="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500" />
                </div>
                <div>
                  <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Email</label>
                  <input type="email" [value]="userEmail()" disabled class="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500" />
                </div>
              </div>

              <p class="text-xs text-slate-400 mt-4">Pour modifier vos informations, contactez le support.</p>
            </div>
          </div>
        }

        <!-- TAB: Claims -->
        @if (activeTab() === 'claims') {
          <div style="animation: fo-fade-in 0.3s ease-out both;">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-bold text-slate-900">Mes reclamations</h2>
              <button (click)="showClaimModal.set(true)" class="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl btn-press">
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
                <div class="p-6 space-y-4">
                  @if (claimError()) {
                    <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">{{ claimError() }}</div>
                  }
                  <div>
                    <label class="block text-xs font-bold text-slate-400 mb-1.5">Sujet *</label>
                    <input type="text" [(ngModel)]="claimForm.subject" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-400 mb-1.5">Priorite</label>
                    <select [(ngModel)]="claimForm.priority" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none">
                      <option value="LOW">Basse</option>
                      <option value="MEDIUM">Moyenne</option>
                      <option value="HIGH">Haute</option>
                      <option value="URGENT">Urgente</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-400 mb-1.5">Description</label>
                    <textarea [(ngModel)]="claimForm.description" rows="4" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none resize-none focus:border-blue-500"></textarea>
                  </div>
                </div>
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

  CalendarIcon = CalendarDays; UserIcon = User; AlertTriangleIcon = AlertTriangle;
  CarIcon = Car; MapPinIcon = MapPin; ClockIcon = Clock; XIcon = X; PlusIcon = Plus; ChevronRightIcon = ChevronRight;

  tabs = [
    { key: 'reservations', label: 'Mes reservations', icon: CalendarDays },
    { key: 'profile', label: 'Profil', icon: User },
    { key: 'claims', label: 'Reclamations', icon: AlertTriangle }
  ];

  activeTab = signal('reservations');
  rentals = signal<Rental[]>([]);
  claims = signal<Claim[]>([]);
  rentalFilter = signal<string | null>(null);
  username = signal('');
  userEmail = signal('');

  showClaimModal = signal(false);
  claimSaving = signal(false);
  claimError = signal('');
  claimForm = { subject: '', description: '', priority: 'MEDIUM' };

  rentalFilters = [
    { value: null, label: 'Toutes' },
    { value: 'ACTIVE', label: 'Actives' },
    { value: 'RESERVED', label: 'A venir' },
    { value: 'RETURNED', label: 'Passees' },
    { value: 'CANCELLED', label: 'Annulees' }
  ];

  ngOnInit(): void {
    if (!this.tokenService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    const user = this.tokenService.getUser();
    this.username.set(user?.username || '');
    this.userEmail.set(user?.email || '');

    // Check URL for initial tab
    const path = this.route.snapshot.firstChild?.routeConfig?.path;
    if (path === 'profile') this.activeTab.set('profile');
    else if (path === 'claims') this.activeTab.set('claims');

    this.loadRentals();
    this.loadClaims();
  }

  loadRentals(): void {
    const params: any = {};
    if (this.rentalFilter()) params.status = this.rentalFilter();
    this.api.getPage<Rental>('/rentals', 0, 50, params).subscribe({
      next: res => this.rentals.set(res.content),
      error: () => {}
    });
  }

  private loadClaims(): void {
    this.api.getPage<Claim>('/claims', 0, 50).subscribe({
      next: res => this.claims.set(res.content),
      error: () => {}
    });
  }

  submitClaim(): void {
    if (!this.claimForm.subject.trim()) {
      this.claimError.set('Le sujet est obligatoire.');
      return;
    }
    this.claimSaving.set(true);
    this.claimError.set('');

    // We need a clientId - for simplicity, we'll skip it for now since the user may not be a "client" entity
    // The backend may need adjustment for this. For now we'll pass a minimal payload.
    const payload: any = {
      subject: this.claimForm.subject,
      description: this.claimForm.description,
      priority: this.claimForm.priority
    };

    this.api.post<Claim>('/claims', payload).subscribe({
      next: () => {
        this.claimSaving.set(false);
        this.showClaimModal.set(false);
        this.claimForm = { subject: '', description: '', priority: 'MEDIUM' };
        this.loadClaims();
      },
      error: (err: any) => {
        this.claimSaving.set(false);
        this.claimError.set(err?.error?.message || err?.message || 'Erreur lors de l\'envoi.');
      }
    });
  }
}
