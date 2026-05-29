import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LucideAngularModule, Shield, BarChart3, Building2, Users, LogOut, Settings } from 'lucide-angular';

@Component({
  selector: 'app-platform-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule],
  template: `
    <div class="flex h-screen bg-slate-50">
      <!-- Sidebar -->
      <aside class="w-64 bg-gradient-to-b from-indigo-950 to-purple-950 text-white flex flex-col shrink-0">
        <!-- Logo -->
        <div class="p-6 border-b border-white/10">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <lucide-icon [img]="ShieldIcon" [size]="20" class="text-white"></lucide-icon>
            </div>
            <div>
              <h1 class="text-lg font-bold tracking-tight">KarFlow</h1>
              <p class="text-[10px] text-purple-300 uppercase tracking-widest">Platform Admin</p>
            </div>
          </div>
        </div>

        <!-- Navigation -->
        <nav class="flex-1 p-4 space-y-1">
          <a routerLink="/platform/dashboard" routerLinkActive="bg-white/10 !text-white"
             class="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 transition-all duration-200">
            <lucide-icon [img]="BarChart3Icon" [size]="18"></lucide-icon>
            Dashboard
          </a>
          <a routerLink="/platform/organisations" routerLinkActive="bg-white/10 !text-white"
             class="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 transition-all duration-200">
            <lucide-icon [img]="Building2Icon" [size]="18"></lucide-icon>
            Organisations
          </a>
          <a routerLink="/platform/users" routerLinkActive="bg-white/10 !text-white"
             class="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 transition-all duration-200">
            <lucide-icon [img]="UsersIcon" [size]="18"></lucide-icon>
            Utilisateurs
          </a>

          <div class="mt-4 pt-4 border-t border-white/10">
            <p class="px-4 mb-2 text-[10px] uppercase tracking-widest text-white/30 font-semibold">Configuration</p>
            <a routerLink="/platform/settings" routerLinkActive="bg-white/10 !text-white"
               class="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 transition-all duration-200">
              <lucide-icon [img]="SettingsIcon" [size]="18"></lucide-icon>
              Reglages
            </a>
          </div>
        </nav>

        <!-- User -->
        <div class="p-4 border-t border-white/10">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-xs font-bold shadow-lg shadow-purple-500/20">
              SA
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium truncate">{{ authService.username() || 'Super Admin' }}</p>
              <p class="text-[11px] text-purple-300">Plateforme</p>
            </div>
            <button (click)="logout()" class="text-white/50 hover:text-white transition-colors duration-200"
                    title="Deconnexion">
              <lucide-icon [img]="LogOutIcon" [size]="18"></lucide-icon>
            </button>
          </div>
        </div>
      </aside>

      <!-- Main content -->
      <main class="flex-1 overflow-y-auto p-8">
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class PlatformLayoutComponent {
  authService = inject(AuthService);

  ShieldIcon = Shield;
  BarChart3Icon = BarChart3;
  Building2Icon = Building2;
  UsersIcon = Users;
  LogOutIcon = LogOut;
  SettingsIcon = Settings;

  logout(): void {
    this.authService.logout();
  }
}
