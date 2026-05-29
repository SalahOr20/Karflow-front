import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { LucideAngularModule, Building2, Crown, Search, Shield, CheckCircle, AlertTriangle, Clock, Briefcase } from 'lucide-angular';

interface Organisation {
  id: string;
  name: string;
  email: string;
  plan: string;
  subscriptionStatus: string;
  userCount: number;
  vehicleCount: number;
  createdAt: string;
}

@Component({
  selector: 'app-platform-organisations',
  standalone: true,
  imports: [LucideAngularModule, DatePipe],
  template: `
    <div class="animate-fade-in-up">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Organisations</h1>
          <p class="text-sm text-slate-400 mt-1">Gestion de toutes les organisations de la plateforme</p>
        </div>
      </div>

      <!-- Search -->
      <div class="mb-6">
        <div class="relative max-w-md">
          <lucide-icon [img]="SearchIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
          <input type="text" (input)="onSearch($event)"
                 placeholder="Rechercher une organisation..."
                 class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all duration-200" />
        </div>
      </div>

      <!-- Success message -->
      @if (successMsg()) {
        <div class="mb-4 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 font-medium animate-fade-in-up">
          {{ successMsg() }}
        </div>
      }

      @if (filtered().length) {
        <div class="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-100">
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Organisation</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Email</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Plan</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Statut</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Utilisateurs</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Vehicules</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Inscription</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Changer le plan</th>
              </tr>
            </thead>
            <tbody>
              @for (org of filtered(); track org.id) {
                <tr class="border-b border-slate-50 hover:bg-slate-50/50 transition-colors duration-150">
                  <td class="px-6 py-4">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-xl flex items-center justify-center"
                           [class]="org.plan === 'MAX' ? 'bg-gradient-to-br from-violet-100 to-purple-100' : org.plan === 'PRO' ? 'bg-gradient-to-br from-blue-100 to-cyan-100' : 'bg-gradient-to-br from-amber-100 to-orange-100'">
                        <lucide-icon [img]="org.plan === 'MAX' ? CrownIcon : org.plan === 'PRO' ? BriefcaseIcon : ClockIcon"
                                     [size]="16"
                                     [class]="org.plan === 'MAX' ? 'text-violet-600' : org.plan === 'PRO' ? 'text-blue-600' : 'text-amber-600'"></lucide-icon>
                      </div>
                      <span class="font-semibold text-slate-700">{{ org.name }}</span>
                    </div>
                  </td>
                  <td class="px-6 py-4 text-slate-500">{{ org.email }}</td>
                  <td class="px-6 py-4">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold"
                          [class]="planBadgeClass(org.plan)">
                      @if (org.plan === 'MAX') {
                        <lucide-icon [img]="CrownIcon" [size]="12"></lucide-icon>
                      }
                      {{ planLabel(org.plan) }}
                    </span>
                  </td>
                  <td class="px-6 py-4">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold"
                          [class]="statusBadgeClass(org.subscriptionStatus)">
                      {{ statusLabel(org.subscriptionStatus) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 text-slate-600 font-medium">{{ org.userCount }}</td>
                  <td class="px-6 py-4 text-slate-600 font-medium">{{ org.vehicleCount }}</td>
                  <td class="px-6 py-4 text-slate-400 text-xs">{{ org.createdAt | date:'dd/MM/yyyy' }}</td>
                  <td class="px-6 py-4">
                    <div class="flex items-center gap-2">
                      <select [value]="org.plan"
                              (change)="onPlanSelect(org, $event)"
                              class="px-3 py-2 text-xs font-semibold border rounded-xl bg-white text-slate-700 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none cursor-pointer transition-all duration-200"
                              [class]="org.plan === 'MAX' ? 'border-violet-300' : org.plan === 'PRO' ? 'border-blue-300' : 'border-amber-300'">
                        <option value="TRIAL">Essai gratuit</option>
                        <option value="PRO">Pro — 299 MAD/mois</option>
                        <option value="MAX">Max — 599 MAD/mois</option>
                      </select>
                      @if (pendingPlan()[org.id]) {
                        <button (click)="confirmPlanChange(org)"
                                class="px-3 py-2 bg-gradient-to-r from-purple-500 to-violet-600 text-white rounded-xl text-xs font-bold btn-press shadow-md shadow-purple-500/20 transition-all duration-200 hover:shadow-lg">
                          Confirmer
                        </button>
                        <button (click)="cancelPlanChange(org)"
                                class="px-2 py-2 text-slate-400 hover:text-slate-600 transition-colors text-xs">
                          Annuler
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-20">
          <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center mb-4">
            <lucide-icon [img]="Building2Icon" [size]="28" class="text-purple-400"></lucide-icon>
          </div>
          <p class="text-sm font-medium text-slate-400">Aucune organisation trouvee</p>
        </div>
      }
    </div>
  `
})
export class PlatformOrganisationsComponent implements OnInit {
  private api = inject(ApiService);

  organisations = signal<Organisation[]>([]);
  searchTerm = signal('');
  pendingPlan = signal<Record<string, string>>({});
  successMsg = signal('');

  Building2Icon = Building2; CrownIcon = Crown; SearchIcon = Search;
  ShieldIcon = Shield; CheckCircleIcon = CheckCircle; AlertTriangleIcon = AlertTriangle;
  ClockIcon = Clock; BriefcaseIcon = Briefcase;

  filtered = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.organisations();
    return this.organisations().filter(o =>
      o.name.toLowerCase().includes(term) ||
      o.email.toLowerCase().includes(term) ||
      o.plan.toLowerCase().includes(term)
    );
  });

  ngOnInit(): void {
    this.loadOrganisations();
  }

  loadOrganisations(): void {
    this.api.get<Organisation[]>('/platform/organisations').subscribe({
      next: data => this.organisations.set(data),
      error: () => this.organisations.set([])
    });
  }

  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  onPlanSelect(org: Organisation, event: Event): void {
    const newPlan = (event.target as HTMLSelectElement).value;
    if (newPlan === org.plan) {
      this.pendingPlan.update(p => { const copy = { ...p }; delete copy[org.id]; return copy; });
      return;
    }
    this.pendingPlan.update(p => ({ ...p, [org.id]: newPlan }));
  }

  confirmPlanChange(org: Organisation): void {
    const newPlan = this.pendingPlan()[org.id];
    if (!newPlan) return;

    this.api.patch<void>(`/platform/organisations/${org.id}/plan`, { plan: newPlan }).subscribe({
      next: () => {
        this.organisations.update(orgs =>
          orgs.map(o => o.id === org.id ? {
            ...o,
            plan: newPlan,
            subscriptionStatus: newPlan === 'TRIAL' ? 'TRIAL' : 'ACTIVE'
          } : o)
        );
        this.pendingPlan.update(p => { const copy = { ...p }; delete copy[org.id]; return copy; });
        this.successMsg.set(`Plan de "${org.name}" mis a jour vers ${this.planLabel(newPlan)}`);
        setTimeout(() => this.successMsg.set(''), 4000);
      },
      error: () => {
        this.pendingPlan.update(p => { const copy = { ...p }; delete copy[org.id]; return copy; });
      }
    });
  }

  cancelPlanChange(org: Organisation): void {
    this.pendingPlan.update(p => { const copy = { ...p }; delete copy[org.id]; return copy; });
  }

  planLabel(plan: string): string {
    const labels: Record<string, string> = { TRIAL: 'Essai', PRO: 'Pro', MAX: 'Max' };
    return labels[plan] || plan;
  }

  planBadgeClass(plan: string): string {
    const c: Record<string, string> = {
      TRIAL: 'bg-amber-50 text-amber-700 border border-amber-200',
      PRO: 'bg-blue-50 text-blue-700 border border-blue-200',
      MAX: 'bg-violet-50 text-violet-700 border border-violet-200',
    };
    return c[plan] || c['TRIAL'];
  }

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      TRIAL: 'En essai', ACTIVE: 'Actif', EXPIRED: 'Expire', SUSPENDED: 'Suspendu', CANCELLED: 'Annule'
    };
    return labels[status] || status;
  }

  statusBadgeClass(status: string): string {
    const c: Record<string, string> = {
      TRIAL: 'bg-amber-50 text-amber-600',
      ACTIVE: 'bg-emerald-50 text-emerald-600',
      EXPIRED: 'bg-red-50 text-red-600',
      SUSPENDED: 'bg-red-50 text-red-600',
      CANCELLED: 'bg-slate-100 text-slate-500',
    };
    return c[status] || c['TRIAL'];
  }
}
