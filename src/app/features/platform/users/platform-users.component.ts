import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { LucideAngularModule, Users, Search, ToggleLeft, ToggleRight, CheckCircle, XCircle } from 'lucide-angular';

interface PlatformUser {
  id: string;
  username: string;
  email: string;
  organisationName: string;
  roles: string[];
  enabled: boolean;
  createdAt: string;
}

@Component({
  selector: 'app-platform-users',
  standalone: true,
  imports: [LucideAngularModule, DatePipe],
  template: `
    <div class="animate-fade-in-up">
      <!-- Header -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Utilisateurs</h1>
          <p class="text-sm text-slate-400 mt-1">Tous les utilisateurs de la plateforme</p>
        </div>
      </div>

      <!-- Search -->
      <div class="mb-6">
        <div class="relative max-w-md">
          <lucide-icon [img]="SearchIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
          <input type="text" (input)="onSearch($event)"
                 placeholder="Rechercher par nom, email, organisation..."
                 class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all duration-200" />
        </div>
      </div>

      @if (filtered().length) {
        <div class="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-100">
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Utilisateur</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Email</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Organisation</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Roles</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Statut</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Inscription</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (user of filtered(); track user.id) {
                <tr class="border-b border-slate-50 hover:bg-slate-50/50 transition-colors duration-150">
                  <td class="px-6 py-4">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-xs font-bold text-indigo-600">
                        {{ user.username.substring(0, 2).toUpperCase() }}
                      </div>
                      <span class="font-semibold text-slate-700">{{ user.username }}</span>
                    </div>
                  </td>
                  <td class="px-6 py-4 text-slate-500">{{ user.email }}</td>
                  <td class="px-6 py-4">
                    <span class="text-sm text-slate-600 font-medium">{{ user.organisationName }}</span>
                  </td>
                  <td class="px-6 py-4">
                    <div class="flex flex-wrap gap-1">
                      @for (role of user.roles; track role) {
                        <span class="px-2 py-0.5 rounded-md text-[11px] font-semibold"
                              [class]="roleClass(role)">
                          {{ role }}
                        </span>
                      }
                    </div>
                  </td>
                  <td class="px-6 py-4">
                    <div class="flex items-center gap-1.5">
                      @if (user.enabled) {
                        <lucide-icon [img]="CheckCircleIcon" [size]="15" class="text-emerald-500"></lucide-icon>
                        <span class="text-xs font-semibold text-emerald-600">Actif</span>
                      } @else {
                        <lucide-icon [img]="XCircleIcon" [size]="15" class="text-slate-400"></lucide-icon>
                        <span class="text-xs font-semibold text-slate-400">Inactif</span>
                      }
                    </div>
                  </td>
                  <td class="px-6 py-4 text-slate-400 text-xs">{{ user.createdAt | date:'dd/MM/yyyy' }}</td>
                  <td class="px-6 py-4">
                    <button (click)="toggleUser(user)"
                            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
                            [class]="user.enabled
                              ? 'text-rose-600 bg-rose-50 hover:bg-rose-100'
                              : 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100'">
                      @if (user.enabled) {
                        <lucide-icon [img]="ToggleRightIcon" [size]="14"></lucide-icon>
                        Desactiver
                      } @else {
                        <lucide-icon [img]="ToggleLeftIcon" [size]="14"></lucide-icon>
                        Activer
                      }
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-20">
          <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center mb-4">
            <lucide-icon [img]="UsersIcon" [size]="28" class="text-indigo-400"></lucide-icon>
          </div>
          <p class="text-sm font-medium text-slate-400">Aucun utilisateur trouve</p>
        </div>
      }
    </div>
  `
})
export class PlatformUsersComponent implements OnInit {
  private api = inject(ApiService);

  users = signal<PlatformUser[]>([]);
  searchTerm = signal('');

  UsersIcon = Users;
  SearchIcon = Search;
  ToggleLeftIcon = ToggleLeft;
  ToggleRightIcon = ToggleRight;
  CheckCircleIcon = CheckCircle;
  XCircleIcon = XCircle;

  filtered = () => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.users();
    return this.users().filter(u =>
      u.username.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.organisationName.toLowerCase().includes(term) ||
      u.roles.some(r => r.toLowerCase().includes(term))
    );
  };

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.api.get<PlatformUser[]>('/platform/users').subscribe({
      next: data => this.users.set(data),
      error: () => this.users.set([])
    });
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
  }

  roleClass(role: string): string {
    const classes: Record<string, string> = {
      SUPER_ADMIN: 'bg-indigo-100 text-indigo-700',
      OWNER: 'bg-purple-100 text-purple-700',
      ADMIN: 'bg-blue-100 text-blue-700',
      AGENT: 'bg-cyan-100 text-cyan-700',
      CLIENT: 'bg-slate-100 text-slate-600',
    };
    return classes[role] || 'bg-slate-100 text-slate-600';
  }

  toggleUser(user: PlatformUser): void {
    const action = user.enabled ? 'desactiver' : 'activer';
    if (!confirm(`Voulez-vous ${action} l'utilisateur "${user.username}" ?`)) return;

    this.api.patch<void>(`/platform/users/${user.id}/toggle`).subscribe({
      next: () => {
        this.users.update(users =>
          users.map(u => u.id === user.id ? { ...u, enabled: !u.enabled } : u)
        );
      }
    });
  }
}
