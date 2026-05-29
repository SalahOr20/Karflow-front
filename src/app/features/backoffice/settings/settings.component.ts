import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { LucideAngularModule, Building2, Users, Shield, Save, Plus, Trash2, Mail, Phone, MapPin, Globe, X } from 'lucide-angular';

interface Organisation {
  id: string; name: string; siret: string; phone: string; email: string;
  logoUrl: string; address: string; subscriptionPlan: string;
}

interface AppUser {
  id: string; username: string; email: string; role: string; enabled: boolean; createdAt: string;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [ReactiveFormsModule, StatusBadgeComponent, LucideAngularModule],
  template: `
    <div class="animate-fade-in-up">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-slate-800">Parametres</h1>
        <p class="text-sm text-slate-400 mt-1">Gerez votre organisation et vos utilisateurs</p>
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

              <form [formGroup]="orgForm" (ngSubmit)="saveOrg()" class="space-y-5">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label class="block text-sm font-semibold text-slate-600 mb-2">Nom de l'agence</label>
                    <div class="relative">
                      <lucide-icon [img]="Building2Icon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                      <input type="text" formControlName="name"
                             class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200" />
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm font-semibold text-slate-600 mb-2">SIRET</label>
                    <input type="text" formControlName="siret"
                           class="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                           placeholder="123 456 789 00012" />
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label class="block text-sm font-semibold text-slate-600 mb-2">Email</label>
                    <div class="relative">
                      <lucide-icon [img]="MailIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                      <input type="email" formControlName="email"
                             class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200" />
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm font-semibold text-slate-600 mb-2">Telephone</label>
                    <div class="relative">
                      <lucide-icon [img]="PhoneIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                      <input type="tel" formControlName="phone"
                             class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200" />
                    </div>
                  </div>
                </div>

                <div>
                  <label class="block text-sm font-semibold text-slate-600 mb-2">Adresse</label>
                  <div class="relative">
                    <lucide-icon [img]="MapPinIcon" [size]="18" class="absolute left-4 top-3 text-slate-300"></lucide-icon>
                    <textarea formControlName="address" rows="3"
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
              <h3 class="text-3xl font-bold mb-2">{{ orgForm.get('subscriptionPlan')?.value || 'FREE' }}</h3>
              <p class="text-sm text-slate-400 mb-6">Gerez jusqu'a 10 vehicules</p>
              <button class="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-semibold transition-all duration-200 backdrop-blur btn-press">
                Mettre a niveau
              </button>
            </div>

            <div class="bg-white rounded-2xl border border-slate-100 p-6 mt-4">
              <h4 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Statistiques compte</h4>
              <div class="space-y-3">
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Vehicules</span>
                  <span class="font-bold text-slate-800">--</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Utilisateurs</span>
                  <span class="font-bold text-slate-800">{{ users().length || 1 }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Villes</span>
                  <span class="font-bold text-slate-800">--</span>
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
            <button (click)="showUserModal.set(true); userError.set('')" class="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl text-sm font-semibold btn-press shadow-lg shadow-blue-500/25">
              <lucide-icon [img]="PlusIcon" [size]="16"></lucide-icon>
              Inviter
            </button>
          </div>

          <!-- Users list -->
          <div class="space-y-3">
            <!-- Current user -->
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

            <!-- Other users from API -->
            @for (u of users(); track u.id) {
              <div class="flex items-center justify-between py-4 px-4 bg-white border border-slate-100 rounded-xl hover:bg-slate-50/50 transition-colors duration-150">
                <div class="flex items-center gap-4">
                  <div class="w-11 h-11 rounded-full bg-gradient-to-br from-slate-300 to-slate-400 flex items-center justify-center text-white text-sm font-bold">
                    {{ u.username.substring(0, 2).toUpperCase() }}
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-slate-800">{{ u.username }}</p>
                    <p class="text-xs text-slate-400">{{ u.email }}</p>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <app-status-badge [status]="u.enabled ? 'AVAILABLE' : 'DECOMMISSIONED'" [label]="u.enabled ? 'Actif' : 'Inactif'" />
                  <span class="text-xs font-semibold px-2.5 py-1 rounded-lg"
                        [class]="u.role === 'ADMIN' ? 'bg-purple-50 text-purple-600' : 'bg-slate-100 text-slate-600'">
                    {{ u.role === 'ADMIN' ? 'Admin' : 'Agent' }}
                  </span>
                  <button (click)="deleteUser(u)" class="p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all duration-150">
                    <lucide-icon [img]="Trash2Icon" [size]="15"></lucide-icon>
                  </button>
                </div>
              </div>
            }
          </div>

          <div class="mt-8 pt-6 border-t border-slate-100">
            <h4 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Roles disponibles</h4>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="p-4 rounded-xl border border-blue-200 bg-blue-50/50">
                <div class="flex items-center gap-2 mb-2">
                  <lucide-icon [img]="ShieldIcon" [size]="16" class="text-blue-500"></lucide-icon>
                  <span class="text-sm font-bold text-blue-700">OWNER</span>
                </div>
                <p class="text-xs text-blue-600/70">Acces complet. Peut gerer les parametres, utilisateurs et abonnement.</p>
              </div>
              <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                <div class="flex items-center gap-2 mb-2">
                  <lucide-icon [img]="ShieldIcon" [size]="16" class="text-slate-500"></lucide-icon>
                  <span class="text-sm font-bold text-slate-700">ADMIN</span>
                </div>
                <p class="text-xs text-slate-500">Gere vehicules, clients, locations et factures. Pas d'acces aux parametres.</p>
              </div>
              <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                <div class="flex items-center gap-2 mb-2">
                  <lucide-icon [img]="ShieldIcon" [size]="16" class="text-slate-500"></lucide-icon>
                  <span class="text-sm font-bold text-slate-700">AGENT</span>
                </div>
                <p class="text-xs text-slate-500">Gere les locations et clients. Lecture seule sur les vehicules.</p>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- Roles Tab -->
      @if (activeTab() === 'roles') {
        <div class="bg-white rounded-2xl border border-slate-100 p-6">
          <h3 class="text-lg font-bold text-slate-800 mb-6">Permissions par role</h3>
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
                      @else { <span class="text-slate-300">--</span> }
                    </td>
                    <td class="px-4 py-3 text-center">
                      @if (perm.admin) { <span class="text-emerald-500 text-lg">&#10003;</span> }
                      @else { <span class="text-slate-300">--</span> }
                    </td>
                    <td class="px-4 py-3 text-center">
                      @if (perm.agent) { <span class="text-emerald-500 text-lg">&#10003;</span> }
                      @else { <span class="text-slate-300">--</span> }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>

    <!-- Create User Modal -->
    @if (showUserModal()) {
      <div class="fixed inset-0 z-[70] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 modal-backdrop" (click)="showUserModal.set(false)"></div>
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg modal-panel">
          <div class="flex items-center justify-between p-6 border-b border-slate-100">
            <h2 class="text-lg font-bold text-slate-800">Nouvel utilisateur</h2>
            <button (click)="showUserModal.set(false)" class="p-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition-all">
              <lucide-icon [img]="XIcon" [size]="18"></lucide-icon>
            </button>
          </div>
          <form [formGroup]="userForm" (ngSubmit)="createUser()" class="p-6 space-y-4">
            @if (userError()) {
              <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">{{ userError() }}</div>
            }
            @if (userSuccess()) {
              <div class="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-600">{{ userSuccess() }}</div>
            }
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Nom d'utilisateur *</label>
              <input type="text" formControlName="username" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" placeholder="ex: jean.dupont" />
              @if (userForm.get('username')?.touched && userForm.get('username')?.invalid) {
                <p class="text-xs text-rose-500 mt-1">Nom d'utilisateur obligatoire (min. 3 caracteres)</p>
              }
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Email *</label>
              <input type="email" formControlName="email" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" placeholder="jean.dupont&#64;exemple.com" />
              @if (userForm.get('email')?.touched && userForm.get('email')?.invalid) {
                <p class="text-xs text-rose-500 mt-1">Email valide obligatoire</p>
              }
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Mot de passe *</label>
              <input type="password" formControlName="password" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" placeholder="Min. 6 caracteres" />
              @if (userForm.get('password')?.touched && userForm.get('password')?.invalid) {
                <p class="text-xs text-rose-500 mt-1">Mot de passe obligatoire (min. 6 caracteres)</p>
              }
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Role *</label>
              <select formControlName="role" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
                <option value="ADMIN">Admin</option>
                <option value="AGENT">Agent</option>
              </select>
            </div>
          </form>
          <div class="flex justify-end gap-3 p-6 border-t border-slate-100">
            <button (click)="showUserModal.set(false)" class="px-5 py-2.5 text-sm font-semibold text-slate-500 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">Annuler</button>
            <button (click)="createUser()" [disabled]="savingUser() || userForm.invalid" class="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25 btn-press disabled:opacity-50">
              {{ savingUser() ? 'Creation...' : 'Creer' }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class SettingsComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  authService = inject(AuthService);

  Building2Icon = Building2; UsersIcon = Users; ShieldIcon = Shield; SaveIcon = Save;
  PlusIcon = Plus; Trash2Icon = Trash2; MailIcon = Mail; PhoneIcon = Phone;
  MapPinIcon = MapPin; GlobeIcon = Globe; XIcon = X;

  activeTab = signal('org');
  saved = signal(false);
  users = signal<AppUser[]>([]);

  // Create user modal
  showUserModal = signal(false);
  savingUser = signal(false);
  userError = signal('');
  userSuccess = signal('');

  tabs = [
    { id: 'org', label: 'Organisation', icon: Building2 },
    { id: 'users', label: 'Utilisateurs', icon: Users },
    { id: 'roles', label: 'Roles & Permissions', icon: Shield },
  ];

  // Organisation reactive form
  orgForm: FormGroup = this.fb.group({
    name: [''],
    siret: [''],
    phone: [''],
    email: ['', [Validators.email]],
    address: [''],
    subscriptionPlan: ['FREE'],
  });

  // User creation reactive form
  userForm: FormGroup = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['ADMIN', Validators.required],
  });

  permissionMatrix = [
    { name: 'VEHICLE_READ', label: 'Voir les vehicules', owner: true, admin: true, agent: true },
    { name: 'VEHICLE_WRITE', label: 'Gerer les vehicules', owner: true, admin: true, agent: false },
    { name: 'CLIENT_READ', label: 'Voir les clients', owner: true, admin: true, agent: true },
    { name: 'CLIENT_WRITE', label: 'Gerer les clients', owner: true, admin: true, agent: true },
    { name: 'RENTAL_MANAGE', label: 'Gerer les locations', owner: true, admin: true, agent: true },
    { name: 'INVOICE_MANAGE', label: 'Gerer les factures', owner: true, admin: true, agent: false },
    { name: 'DASHBOARD_VIEW', label: 'Voir le tableau de bord', owner: true, admin: true, agent: false },
    { name: 'SETTINGS_MANAGE', label: 'Gerer les parametres', owner: true, admin: false, agent: false },
  ];

  ngOnInit(): void {
    this.api.get<any>('/organisations/me').subscribe({
      next: data => {
        if (data) {
          this.orgForm.patchValue({
            name: data.name || '',
            siret: data.siret || '',
            phone: data.phone || '',
            email: data.email || '',
            address: data.address || '',
            subscriptionPlan: data.subscriptionPlan || 'FREE',
          });
        }
      },
      error: () => {}
    });
    this.loadUsers();
  }

  saveOrg(): void {
    const { name, siret, phone, email, address } = this.orgForm.getRawValue();
    this.api.put<any>('/organisations', { name, siret, phone, email, address }).subscribe({
      next: () => { this.saved.set(true); setTimeout(() => this.saved.set(false), 3000); },
      error: () => {}
    });
  }

  loadUsers(): void {
    this.api.getPage<AppUser>('/users', 0, 100).subscribe({
      next: res => this.users.set(res.content),
      error: () => {}
    });
  }

  createUser(): void {
    this.userForm.markAllAsTouched();
    if (this.userForm.invalid) {
      this.userError.set('Veuillez remplir tous les champs obligatoires.');
      return;
    }
    this.savingUser.set(true);
    this.userError.set('');
    this.userSuccess.set('');

    this.api.post<AppUser>('/users', this.userForm.getRawValue()).subscribe({
      next: () => {
        this.savingUser.set(false);
        this.userSuccess.set('Utilisateur cree avec succes.');
        this.userForm.reset({ username: '', email: '', password: '', role: 'ADMIN' });
        this.loadUsers();
        setTimeout(() => { this.showUserModal.set(false); this.userSuccess.set(''); }, 1500);
      },
      error: (err: any) => {
        this.savingUser.set(false);
        this.userError.set(err?.error?.message || err?.message || 'Une erreur est survenue.');
      }
    });
  }

  deleteUser(u: AppUser): void {
    if (!confirm(`Supprimer l'utilisateur ${u.username} ?`)) return;
    this.api.delete(`/users/${u.id}`).subscribe({
      next: () => this.loadUsers(),
      error: () => {}
    });
  }

  getRoleLabel(): string {
    const r = this.authService.roles();
    return r.includes('OWNER') ? 'Proprietaire' : r.includes('ADMIN') ? 'Admin' : 'Agent';
  }
}
