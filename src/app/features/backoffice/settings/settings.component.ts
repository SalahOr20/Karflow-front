import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { LucideAngularModule, Building2, Users, Shield, Save, Plus, Trash2, Mail, Phone, MapPin, Globe } from 'lucide-angular';

interface Organisation {
  id: string; name: string; siret: string; phone: string; email: string;
  logoUrl: string; address: string; subscriptionPlan: string;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, LucideAngularModule],
  template: `
    <div class="animate-fade-in-up">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-slate-800">Paramètres</h1>
        <p class="text-sm text-slate-400 mt-1">Gérez votre organisation et vos utilisateurs</p>
      </div>

      <!-- Tabs -->
      <div class="flex gap-1 mb-8 bg-slate-100 p-1 rounded-xl w-fit">
        @for (tab of tabs; track tab.id) {
          <button (click)="activeTab.set(tab.id)"
                  class="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200"
                  [class]="activeTab() === tab.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'">
            <lucide-icon [img]="tab.icon" [size]="16"></lucide-icon>
            {{ tab.label }}
          </button>
        }
      </div>

      <!-- Organisation Tab -->
      @if (activeTab() === 'org') {
        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div class="xl:col-span-2">
            <div class="bg-white rounded-2xl border border-slate-100 p-8">
              <h3 class="text-lg font-bold text-slate-800 mb-6">Informations de l'agence</h3>

              <form (ngSubmit)="saveOrg()" class="space-y-5">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label class="block text-sm font-semibold text-slate-600 mb-2">Nom de l'agence</label>
                    <div class="relative">
                      <lucide-icon [img]="Building2Icon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                      <input type="text" [(ngModel)]="org.name" name="name"
                             class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200" />
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm font-semibold text-slate-600 mb-2">SIRET</label>
                    <input type="text" [(ngModel)]="org.siret" name="siret"
                           class="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                           placeholder="123 456 789 00012" />
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label class="block text-sm font-semibold text-slate-600 mb-2">Email</label>
                    <div class="relative">
                      <lucide-icon [img]="MailIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                      <input type="email" [(ngModel)]="org.email" name="email"
                             class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200" />
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm font-semibold text-slate-600 mb-2">Téléphone</label>
                    <div class="relative">
                      <lucide-icon [img]="PhoneIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                      <input type="tel" [(ngModel)]="org.phone" name="phone"
                             class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200" />
                    </div>
                  </div>
                </div>

                <div>
                  <label class="block text-sm font-semibold text-slate-600 mb-2">Adresse</label>
                  <div class="relative">
                    <lucide-icon [img]="MapPinIcon" [size]="18" class="absolute left-4 top-3 text-slate-300"></lucide-icon>
                    <textarea [(ngModel)]="org.address" name="address" rows="3"
                              class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200 resize-none"></textarea>
                  </div>
                </div>

                <div class="flex justify-end pt-2">
                  <button type="submit"
                          class="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl text-sm font-semibold btn-press shadow-lg shadow-blue-500/25">
                    <lucide-icon [img]="SaveIcon" [size]="16"></lucide-icon>
                    Enregistrer
                  </button>
                </div>
              </form>
            </div>
          </div>

          <!-- Plan card -->
          <div>
            <div class="bg-gradient-to-br from-slate-900 to-blue-900 rounded-2xl p-6 text-white">
              <div class="flex items-center gap-2 mb-4">
                <lucide-icon [img]="GlobeIcon" [size]="20" class="text-blue-400"></lucide-icon>
                <span class="text-sm font-semibold text-blue-400 uppercase tracking-wider">Plan actuel</span>
              </div>
              <h3 class="text-3xl font-bold mb-2">{{ org.subscriptionPlan || 'FREE' }}</h3>
              <p class="text-sm text-slate-400 mb-6">Gérez jusqu'à 10 véhicules</p>
              <button class="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-semibold transition-all duration-200 backdrop-blur btn-press">
                Mettre à niveau
              </button>
            </div>

            <div class="bg-white rounded-2xl border border-slate-100 p-6 mt-4">
              <h4 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Statistiques compte</h4>
              <div class="space-y-3">
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Véhicules</span>
                  <span class="font-bold text-slate-800">—</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Utilisateurs</span>
                  <span class="font-bold text-slate-800">1</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Villes</span>
                  <span class="font-bold text-slate-800">—</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- Users Tab -->
      @if (activeTab() === 'users') {
        <div class="bg-white rounded-2xl border border-slate-100 p-6">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-lg font-bold text-slate-800">Utilisateurs</h3>
            <button class="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl text-sm font-semibold btn-press shadow-lg shadow-blue-500/25">
              <lucide-icon [img]="PlusIcon" [size]="16"></lucide-icon>
              Inviter
            </button>
          </div>

          <!-- Current user -->
          <div class="space-y-3">
            <div class="flex items-center justify-between py-4 px-4 bg-slate-50 rounded-xl">
              <div class="flex items-center gap-4">
                <div class="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-blue-500/20">
                  {{ authService.username().substring(0, 2).toUpperCase() }}
                </div>
                <div>
                  <p class="text-sm font-semibold text-slate-800">{{ authService.username() }}</p>
                  <p class="text-xs text-slate-400">{{ authService.currentUser()?.email }}</p>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <app-status-badge status="AVAILABLE" label="Actif" />
                <span class="text-xs font-semibold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600">
                  {{ getRoleLabel() }}
                </span>
              </div>
            </div>
          </div>

          <div class="mt-8 pt-6 border-t border-slate-100">
            <h4 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Rôles disponibles</h4>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="p-4 rounded-xl border border-blue-200 bg-blue-50/50">
                <div class="flex items-center gap-2 mb-2">
                  <lucide-icon [img]="ShieldIcon" [size]="16" class="text-blue-500"></lucide-icon>
                  <span class="text-sm font-bold text-blue-700">OWNER</span>
                </div>
                <p class="text-xs text-blue-600/70">Accès complet. Peut gérer les paramètres, utilisateurs et abonnement.</p>
              </div>
              <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                <div class="flex items-center gap-2 mb-2">
                  <lucide-icon [img]="ShieldIcon" [size]="16" class="text-slate-500"></lucide-icon>
                  <span class="text-sm font-bold text-slate-700">ADMIN</span>
                </div>
                <p class="text-xs text-slate-500">Gère véhicules, clients, locations et factures. Pas d'accès aux paramètres.</p>
              </div>
              <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                <div class="flex items-center gap-2 mb-2">
                  <lucide-icon [img]="ShieldIcon" [size]="16" class="text-slate-500"></lucide-icon>
                  <span class="text-sm font-bold text-slate-700">AGENT</span>
                </div>
                <p class="text-xs text-slate-500">Gère les locations et clients. Lecture seule sur les véhicules.</p>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- Roles Tab -->
      @if (activeTab() === 'roles') {
        <div class="bg-white rounded-2xl border border-slate-100 p-6">
          <h3 class="text-lg font-bold text-slate-800 mb-6">Permissions par rôle</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b border-slate-100">
                  <th class="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Permission</th>
                  <th class="px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">Owner</th>
                  <th class="px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">Admin</th>
                  <th class="px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">Agent</th>
                </tr>
              </thead>
              <tbody>
                @for (perm of permissionMatrix; track perm.name) {
                  <tr class="border-b border-slate-50">
                    <td class="px-4 py-3 text-slate-700 font-medium">{{ perm.label }}</td>
                    <td class="px-4 py-3 text-center">
                      @if (perm.owner) { <span class="text-emerald-500 text-lg">&#10003;</span> }
                      @else { <span class="text-slate-300">—</span> }
                    </td>
                    <td class="px-4 py-3 text-center">
                      @if (perm.admin) { <span class="text-emerald-500 text-lg">&#10003;</span> }
                      @else { <span class="text-slate-300">—</span> }
                    </td>
                    <td class="px-4 py-3 text-center">
                      @if (perm.agent) { <span class="text-emerald-500 text-lg">&#10003;</span> }
                      @else { <span class="text-slate-300">—</span> }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `
})
export class SettingsComponent implements OnInit {
  private api = inject(ApiService);
  authService = inject(AuthService);

  Building2Icon = Building2; UsersIcon = Users; ShieldIcon = Shield; SaveIcon = Save;
  PlusIcon = Plus; Trash2Icon = Trash2; MailIcon = Mail; PhoneIcon = Phone;
  MapPinIcon = MapPin; GlobeIcon = Globe;

  activeTab = signal('org');
  saved = signal(false);

  tabs = [
    { id: 'org', label: 'Organisation', icon: Building2 },
    { id: 'users', label: 'Utilisateurs', icon: Users },
    { id: 'roles', label: 'Rôles & Permissions', icon: Shield },
  ];

  org: any = { name: '', siret: '', phone: '', email: '', address: '', subscriptionPlan: 'FREE' };

  permissionMatrix = [
    { name: 'VEHICLE_READ', label: 'Voir les véhicules', owner: true, admin: true, agent: true },
    { name: 'VEHICLE_WRITE', label: 'Gérer les véhicules', owner: true, admin: true, agent: false },
    { name: 'CLIENT_READ', label: 'Voir les clients', owner: true, admin: true, agent: true },
    { name: 'CLIENT_WRITE', label: 'Gérer les clients', owner: true, admin: true, agent: true },
    { name: 'RENTAL_MANAGE', label: 'Gérer les locations', owner: true, admin: true, agent: true },
    { name: 'INVOICE_MANAGE', label: 'Gérer les factures', owner: true, admin: true, agent: false },
    { name: 'DASHBOARD_VIEW', label: 'Voir le tableau de bord', owner: true, admin: true, agent: false },
    { name: 'SETTINGS_MANAGE', label: 'Gérer les paramètres', owner: true, admin: false, agent: false },
  ];

  ngOnInit(): void {
    this.api.get<any>('/organisations/me').subscribe({
      next: data => { if (data) { this.org = { ...this.org, ...data }; } },
      error: () => {}
    });
  }

  saveOrg(): void {
    this.api.put<any>('/organisations', {
      name: this.org.name, siret: this.org.siret, phone: this.org.phone,
      email: this.org.email, address: this.org.address
    }).subscribe({
      next: () => { this.saved.set(true); setTimeout(() => this.saved.set(false), 3000); },
      error: () => {}
    });
  }

  getRoleLabel(): string {
    const r = this.authService.roles();
    return r.includes('OWNER') ? 'Propriétaire' : r.includes('ADMIN') ? 'Admin' : 'Agent';
  }
}
