import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { SidebarService } from '../../services/sidebar.service';
import { LucideAngularModule, Search, Bell, Moon, Sun } from 'lucide-angular';
import { BreadcrumbComponent } from '../breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [LucideAngularModule, BreadcrumbComponent],
  template: `
    <header class="fixed top-0 right-0 h-16 z-40 flex items-center justify-between px-6 transition-all duration-300
                    bg-white/80 backdrop-blur-xl border-b border-slate-200/60
                    dark:bg-slate-900/80 dark:border-slate-700/60"
            [style.left.px]="sidebarWidth">

      <!-- Breadcrumb / Search -->
      <div class="flex items-center gap-4">
        <app-breadcrumb />
        <button class="flex items-center gap-2.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200/80 rounded-xl text-slate-400 transition-all duration-200 group w-64
                       dark:bg-slate-800 dark:hover:bg-slate-700">
          <lucide-icon [img]="SearchIcon" [size]="16" class="text-slate-400"></lucide-icon>
          <span class="text-sm">Rechercher...</span>
          <kbd class="ml-auto text-[10px] font-mono bg-white text-slate-400 px-1.5 py-0.5 rounded border border-slate-200 group-hover:border-slate-300
                      dark:bg-slate-700 dark:border-slate-600">⌘K</kbd>
        </button>
      </div>

      <!-- Right -->
      <div class="flex items-center gap-2">
        <!-- Dark mode toggle -->
        <button (click)="toggleDark()" class="p-2.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all duration-200">
          @if (isDark) {
            <lucide-icon [img]="SunIcon" [size]="18"></lucide-icon>
          } @else {
            <lucide-icon [img]="MoonIcon" [size]="18"></lucide-icon>
          }
        </button>

        <!-- Notifications -->
        <button class="relative p-2.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all duration-200">
          <lucide-icon [img]="BellIcon" [size]="18"></lucide-icon>
          <span class="absolute top-1.5 right-1.5 flex items-center justify-center">
            <span class="absolute inline-flex h-3 w-3 rounded-full bg-rose-400 opacity-40 animate-ping"></span>
            <span class="relative w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
          </span>
        </button>

        <!-- Divider -->
        <div class="h-8 w-px bg-slate-200 mx-1"></div>

        <!-- User -->
        <div class="flex items-center gap-3 pl-1">
          <div class="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-blue-500/15">
            {{ initials() }}
          </div>
          <div class="hidden md:block">
            <p class="text-sm font-semibold text-slate-700 leading-tight">{{ authService.username() }}</p>
            <p class="text-[11px] text-slate-400 leading-tight">{{ roleLabel() }}</p>
          </div>
        </div>
      </div>
    </header>
  `
})
export class TopbarComponent implements OnInit {
  authService = inject(AuthService);
  private sidebarService = inject(SidebarService);
  SearchIcon = Search; BellIcon = Bell; MoonIcon = Moon; SunIcon = Sun;

  get sidebarWidth(): number { return this.sidebarService.collapsed() ? 72 : 260; }
  isDark = false;

  ngOnInit(): void {
    const saved = localStorage.getItem('kf_theme');
    this.isDark = saved === 'dark';
    document.documentElement.classList.toggle('dark', this.isDark);
  }

  initials(): string { return (this.authService.username() || '??').substring(0, 2).toUpperCase(); }

  roleLabel(): string {
    const r = this.authService.roles();
    return r.includes('OWNER') ? 'Propriétaire' : r.includes('ADMIN') ? 'Administrateur' : r.includes('AGENT') ? 'Agent' : '';
  }

  toggleDark(): void {
    this.isDark = !this.isDark;
    document.documentElement.classList.toggle('dark', this.isDark);
    localStorage.setItem('kf_theme', this.isDark ? 'dark' : 'light');
  }
}
