import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { LucideAngularModule, Crown, Clock, Check, X, Zap, Star, Shield, ChevronRight, CalendarDays, CreditCard, RefreshCw, AlertTriangle } from 'lucide-angular';
import { ApiService } from '../../../core/services/api.service';
import { SUBSCRIPTION_PLAN, SUBSCRIPTION_STATUS } from '../../../shared/enums';
import { catchError, of } from 'rxjs';

interface Subscription {
  id: string;
  plan: string;
  status: string;
  trialDaysRemaining?: number;
  trialTotalDays?: number;
  startDate: string;
  endDate: string;
  price?: number;
  autoRenew?: boolean;
}

interface SubscriptionHistory {
  id: string;
  action: string;
  plan: string;
  date: string;
  description: string;
}

interface PlanFeature {
  name: string;
  proIncluded: boolean;
  maxIncluded: boolean;
}

@Component({
  selector: 'app-subscription',
  standalone: true,
  imports: [DatePipe, LucideAngularModule],
  template: `
    <div class="space-y-8 max-w-6xl mx-auto">
      <!-- Header -->
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Abonnement</h1>
        <p class="text-sm text-slate-500 mt-1">G\u00e9rez votre plan et votre facturation</p>
      </div>

      <!-- Section 1: Current Subscription -->
      @if (subscription(); as sub) {
        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div class="p-6 lg:p-8">
            <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              <!-- Plan info -->
              <div class="flex-1 space-y-4">
                <div class="flex items-center gap-3">
                  <div class="w-12 h-12 rounded-xl flex items-center justify-center"
                       [class]="planMeta(sub.plan).bg">
                    <lucide-icon [img]="CrownIcon" [size]="22" [class]="planMeta(sub.plan).color"></lucide-icon>
                  </div>
                  <div>
                    <div class="flex items-center gap-2">
                      <h2 class="text-xl font-bold text-slate-900">{{ planMeta(sub.plan).label }}</h2>
                      <span class="px-2.5 py-0.5 text-xs font-bold rounded-full"
                            [class]="statusMeta(sub.status).bg + ' ' + statusMeta(sub.status).color">
                        {{ statusMeta(sub.status).label }}
                      </span>
                    </div>
                    @if (sub.price) {
                      <p class="text-sm text-slate-500 mt-0.5">{{ sub.price }} MAD / mois</p>
                    }
                  </div>
                </div>

                <!-- Trial progress bar -->
                @if (sub.plan === 'TRIAL' && sub.trialDaysRemaining != null) {
                  <div class="space-y-2">
                    <div class="flex items-center justify-between text-sm">
                      <span class="text-slate-500">P\u00e9riode d'essai</span>
                      <span class="font-semibold" [class]="sub.trialDaysRemaining <= 5 ? 'text-red-600' : 'text-amber-600'">
                        {{ sub.trialDaysRemaining }} jour{{ sub.trialDaysRemaining > 1 ? 's' : '' }} restant{{ sub.trialDaysRemaining > 1 ? 's' : '' }}
                      </span>
                    </div>
                    <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div class="h-full rounded-full transition-all duration-500"
                           [class]="sub.trialDaysRemaining <= 5 ? 'bg-gradient-to-r from-red-500 to-red-400' : 'bg-gradient-to-r from-amber-500 to-amber-400'"
                           [style.width.%]="trialProgress()">
                      </div>
                    </div>
                  </div>
                }

                <!-- Dates & auto-renew -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-lg bg-slate-50 flex items-center justify-center">
                      <lucide-icon [img]="CalendarIcon" [size]="16" class="text-slate-400"></lucide-icon>
                    </div>
                    <div>
                      <p class="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">D\u00e9but</p>
                      <p class="text-sm font-semibold text-slate-700">{{ sub.startDate | date:'dd/MM/yyyy' }}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-lg bg-slate-50 flex items-center justify-center">
                      <lucide-icon [img]="ClockIcon" [size]="16" class="text-slate-400"></lucide-icon>
                    </div>
                    <div>
                      <p class="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Expiration</p>
                      <p class="text-sm font-semibold text-slate-700">{{ sub.endDate | date:'dd/MM/yyyy' }}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-lg bg-slate-50 flex items-center justify-center">
                      <lucide-icon [img]="RefreshIcon" [size]="16" class="text-slate-400"></lucide-icon>
                    </div>
                    <div>
                      <p class="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Renouvellement</p>
                      <button (click)="toggleAutoRenew()" class="text-sm font-semibold flex items-center gap-1.5 mt-0.5"
                              [class]="sub.autoRenew ? 'text-emerald-600' : 'text-slate-400'">
                        <span class="w-8 h-[18px] rounded-full transition-all duration-200 flex items-center px-0.5"
                              [class]="sub.autoRenew ? 'bg-emerald-500 justify-end' : 'bg-slate-200 justify-start'">
                          <span class="w-3.5 h-3.5 bg-white rounded-full shadow-sm"></span>
                        </span>
                        {{ sub.autoRenew ? 'Actif' : 'Inactif' }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- History timeline -->
          @if (history().length > 0) {
            <div class="border-t border-slate-100 px-6 lg:px-8 py-5">
              <h3 class="text-sm font-bold text-slate-700 mb-4">Historique</h3>
              <div class="space-y-3">
                @for (h of history(); track h.id) {
                  <div class="flex items-start gap-3">
                    <div class="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0"></div>
                    <div class="flex-1 min-w-0">
                      <p class="text-sm text-slate-700">{{ h.description }}</p>
                      <p class="text-xs text-slate-400 mt-0.5">{{ h.date | date:'dd/MM/yyyy HH:mm' }}</p>
                    </div>
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded-md shrink-0"
                          [class]="planMeta(h.plan).bg + ' ' + planMeta(h.plan).color">
                      {{ planMeta(h.plan).label }}
                    </span>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      } @else {
        <!-- Loading skeleton -->
        <div class="bg-white rounded-2xl border border-slate-200 p-8">
          <div class="animate-pulse space-y-4">
            <div class="h-6 bg-slate-100 rounded w-48"></div>
            <div class="h-4 bg-slate-100 rounded w-32"></div>
            <div class="h-3 bg-slate-100 rounded-full w-full mt-4"></div>
          </div>
        </div>
      }

      <!-- Section 2: Plan Comparison -->
      <div>
        <div class="text-center mb-8">
          <h2 class="text-xl font-bold text-slate-900">Choisissez votre plan</h2>
          <p class="text-sm text-slate-500 mt-1">S\u00e9lectionnez le plan qui correspond le mieux \u00e0 vos besoins</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <!-- PRO Card -->
          <div class="relative bg-white rounded-2xl border-2 border-slate-200 p-6 lg:p-8 transition-all duration-300 hover:shadow-lg hover:shadow-slate-100">
            <div class="space-y-6">
              <div>
                <div class="flex items-center gap-2 mb-2">
                  <div class="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                    <lucide-icon [img]="ZapIcon" [size]="20" class="text-blue-600"></lucide-icon>
                  </div>
                  <h3 class="text-lg font-bold text-slate-900">Pro</h3>
                </div>
                <div class="flex items-baseline gap-1">
                  <span class="text-3xl font-extrabold text-slate-900">299</span>
                  <span class="text-sm text-slate-500 font-medium">MAD/mois</span>
                </div>
              </div>

              <div class="space-y-3">
                @for (f of features; track f.name) {
                  <div class="flex items-center gap-2.5">
                    @if (f.proIncluded) {
                      <div class="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center">
                        <lucide-icon [img]="CheckIcon" [size]="12" class="text-emerald-600"></lucide-icon>
                      </div>
                      <span class="text-sm text-slate-700">{{ f.name }}</span>
                    } @else {
                      <div class="w-5 h-5 rounded-full bg-slate-50 flex items-center justify-center">
                        <lucide-icon [img]="XIcon" [size]="12" class="text-slate-300"></lucide-icon>
                      </div>
                      <span class="text-sm text-slate-400">{{ f.name }}</span>
                    }
                  </div>
                }
              </div>

              @if (subscription()?.plan === 'PRO') {
                <button disabled
                        class="w-full py-3 px-4 text-sm font-bold rounded-xl border-2 border-blue-200 text-blue-400 bg-blue-50/50 cursor-not-allowed">
                  Plan actuel &#10003;
                </button>
              } @else {
                <button (click)="openConfirmModal('PRO', 299)"
                        class="w-full py-3 px-4 text-sm font-bold rounded-xl border-2 border-blue-600 text-blue-600 hover:bg-blue-50 transition-all duration-200 btn-press">
                  Choisir Pro
                </button>
              }
            </div>
          </div>

          <!-- MAX Card -->
          <div class="relative bg-white rounded-2xl border-2 border-violet-400 p-6 lg:p-8 shadow-lg shadow-violet-100 transition-all duration-300 hover:shadow-xl hover:shadow-violet-100">
            <!-- Recommended badge -->
            <div class="absolute -top-3 left-1/2 -translate-x-1/2">
              <span class="px-4 py-1 text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-violet-500 rounded-full shadow-md shadow-violet-500/30 flex items-center gap-1">
                <lucide-icon [img]="StarIcon" [size]="12" class="text-amber-300"></lucide-icon>
                Recommand\u00e9
              </span>
            </div>

            <div class="space-y-6 mt-2">
              <div>
                <div class="flex items-center gap-2 mb-2">
                  <div class="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                    <lucide-icon [img]="CrownIcon" [size]="20" class="text-violet-600"></lucide-icon>
                  </div>
                  <h3 class="text-lg font-bold text-slate-900">Max</h3>
                </div>
                <div class="flex items-baseline gap-1">
                  <span class="text-3xl font-extrabold text-slate-900">599</span>
                  <span class="text-sm text-slate-500 font-medium">MAD/mois</span>
                </div>
              </div>

              <div class="space-y-3">
                @for (f of features; track f.name) {
                  <div class="flex items-center gap-2.5">
                    @if (f.maxIncluded) {
                      <div class="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center">
                        <lucide-icon [img]="CheckIcon" [size]="12" class="text-emerald-600"></lucide-icon>
                      </div>
                      <span class="text-sm text-slate-700">{{ f.name }}</span>
                    } @else {
                      <div class="w-5 h-5 rounded-full bg-slate-50 flex items-center justify-center">
                        <lucide-icon [img]="XIcon" [size]="12" class="text-slate-300"></lucide-icon>
                      </div>
                      <span class="text-sm text-slate-400">{{ f.name }}</span>
                    }
                  </div>
                }
              </div>

              @if (subscription()?.plan === 'MAX') {
                <button disabled
                        class="w-full py-3 px-4 text-sm font-bold rounded-xl border-2 border-violet-200 text-violet-400 bg-violet-50/50 cursor-not-allowed">
                  Plan actuel &#10003;
                </button>
              } @else {
                <button (click)="openConfirmModal('MAX', 599)"
                        class="w-full py-3 px-4 text-sm font-bold rounded-xl text-white bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 shadow-md shadow-violet-500/20 transition-all duration-200 btn-press">
                  Choisir Max
                </button>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- Confirmation Modal -->
      @if (showConfirmModal()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" (click)="showConfirmModal.set(false)"></div>
          <div class="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 lg:p-8 space-y-5"
               style="animation: fo-fade-in 0.2s ease-out both;">
            <div class="text-center">
              <div class="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-4"
                   [class]="selectedPlan() === 'MAX' ? 'bg-violet-50' : 'bg-blue-50'">
                <lucide-icon [img]="CrownIcon" [size]="24"
                             [class]="selectedPlan() === 'MAX' ? 'text-violet-600' : 'text-blue-600'"></lucide-icon>
              </div>
              <h3 class="text-lg font-bold text-slate-900">Changer de plan</h3>
              <p class="text-sm text-slate-500 mt-1">
                Vous allez passer au plan <span class="font-bold">{{ selectedPlan() }}</span>
              </p>
            </div>

            <div class="bg-slate-50 rounded-xl p-4 space-y-2">
              <div class="flex items-center justify-between text-sm">
                <span class="text-slate-500">Nouveau plan</span>
                <span class="font-bold text-slate-900">{{ selectedPlan() }}</span>
              </div>
              <div class="flex items-center justify-between text-sm">
                <span class="text-slate-500">Prix mensuel</span>
                <span class="font-bold text-slate-900">{{ selectedPrice() }} MAD</span>
              </div>
              <div class="flex items-center justify-between text-sm">
                <span class="text-slate-500">Date d'effet</span>
                <span class="font-bold text-slate-900">Imm\u00e9diat</span>
              </div>
            </div>

            <div class="flex gap-3">
              <button (click)="showConfirmModal.set(false)"
                      class="flex-1 py-2.5 px-4 text-sm font-semibold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
                Annuler
              </button>
              <button (click)="confirmPlanChange()" [disabled]="changingPlan()"
                      class="flex-1 py-2.5 px-4 text-sm font-bold rounded-xl text-white transition-all duration-200 disabled:opacity-60 btn-press"
                      [class]="selectedPlan() === 'MAX' ? 'bg-gradient-to-r from-violet-600 to-violet-500' : 'bg-gradient-to-r from-blue-600 to-blue-500'">
                @if (changingPlan()) {
                  <span class="flex items-center justify-center gap-2">
                    <span class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Changement...
                  </span>
                } @else {
                  Confirmer
                }
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class SubscriptionComponent implements OnInit {
  private api = inject(ApiService);

  CrownIcon = Crown; ClockIcon = Clock; CheckIcon = Check; XIcon = X;
  ZapIcon = Zap; StarIcon = Star; ShieldIcon = Shield; ChevronRightIcon = ChevronRight;
  CalendarIcon = CalendarDays; CreditCardIcon = CreditCard; RefreshIcon = RefreshCw;
  AlertTriangleIcon = AlertTriangle;

  subscription = signal<Subscription | null>(null);
  history = signal<SubscriptionHistory[]>([]);
  showConfirmModal = signal(false);
  selectedPlan = signal('');
  selectedPrice = signal(0);
  changingPlan = signal(false);

  features: PlanFeature[] = [
    { name: 'Dashboard', proIncluded: true, maxIncluded: true },
    { name: 'Gestion v\u00e9hicules', proIncluded: true, maxIncluded: true },
    { name: 'Gestion clients', proIncluded: true, maxIncluded: true },
    { name: 'Gestion locations', proIncluded: true, maxIncluded: true },
    { name: 'Facturation & PDF', proIncluded: true, maxIncluded: true },
    { name: 'R\u00e9clamations', proIncluded: true, maxIncluded: true },
    { name: 'Statistiques', proIncluded: true, maxIncluded: true },
    { name: 'Param\u00e8tres agence', proIncluded: true, maxIncluded: true },
    { name: 'Visibilit\u00e9 frontoffice', proIncluded: false, maxIncluded: true },
    { name: 'R\u00e9servations en ligne', proIncluded: false, maxIncluded: true },
    { name: 'Badge Partenaire', proIncluded: false, maxIncluded: true },
    { name: 'Avis clients', proIncluded: false, maxIncluded: true },
  ];

  trialProgress = computed(() => {
    const sub = this.subscription();
    if (!sub || sub.plan !== 'TRIAL' || sub.trialDaysRemaining == null) return 0;
    const total = sub.trialTotalDays ?? 14;
    const used = total - sub.trialDaysRemaining;
    return Math.min(100, Math.round((used / total) * 100));
  });

  ngOnInit(): void {
    this.loadSubscription();
    this.loadHistory();
  }

  private loadSubscription(): void {
    this.api.get<Subscription>('/subscription').pipe(
      catchError(() => of(null))
    ).subscribe(sub => {
      if (sub) this.subscription.set(sub);
    });
  }

  private loadHistory(): void {
    this.api.get<SubscriptionHistory[]>('/subscription/history').pipe(
      catchError(() => of([]))
    ).subscribe(h => {
      if (h) this.history.set(h);
    });
  }

  planMeta(plan: string) {
    return SUBSCRIPTION_PLAN[plan] ?? { label: plan, color: 'text-slate-700', bg: 'bg-slate-50' };
  }

  statusMeta(status: string) {
    return SUBSCRIPTION_STATUS[status] ?? { label: status, color: 'text-slate-700', bg: 'bg-slate-100' };
  }

  toggleAutoRenew(): void {
    const sub = this.subscription();
    if (!sub) return;
    const newValue = !sub.autoRenew;
    this.api.put<any>('/subscription/auto-renew', { autoRenew: newValue }).pipe(
      catchError(() => of(null))
    ).subscribe(() => {
      this.subscription.set({ ...sub, autoRenew: newValue });
    });
  }

  openConfirmModal(plan: string, price: number): void {
    this.selectedPlan.set(plan);
    this.selectedPrice.set(price);
    this.showConfirmModal.set(true);
  }

  confirmPlanChange(): void {
    this.changingPlan.set(true);
    this.api.put<any>('/subscription/plan', { plan: this.selectedPlan() }).pipe(
      catchError(() => of(null))
    ).subscribe({
      next: () => {
        this.changingPlan.set(false);
        this.showConfirmModal.set(false);
        this.loadSubscription();
        this.loadHistory();
      },
      error: () => {
        this.changingPlan.set(false);
      }
    });
  }
}
