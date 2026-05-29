import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ApiService } from '../../../core/services/api.service';
import { SidebarService } from '../../services/sidebar.service';
import { SUBSCRIPTION_PLAN } from '../../enums';
import { LucideAngularModule, Car, Users, FileText, CreditCard, BarChart3, Settings, AlertTriangle, ChevronLeft, ChevronRight, LogOut, CalendarCheck, Crown } from 'lucide-angular';
import { catchError, of } from 'rxjs';

interface NavSection { label: string; items: NavItem[]; }
interface NavItem { label: string; icon: any; route: string; permission?: string; badge?: number; }

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  template: `
    <aside class="fixed left-0 top-0 h-full z-50 flex flex-col transition-all duration-300 ease-out backdrop-blur-xl"
           [style.width.px]="collapsed() ? 72 : 260"
           style="background: linear-gradient(180deg, rgba(15,23,42,0.97) 0%, rgba(30,41,59,0.97) 100%);">

      <!-- Logo -->
      <div class="h-16 flex items-center px-5 border-b border-white/5">
        @if (!collapsed()) {
          <div class="flex items-center gap-2.5 flex-1 min-w-0">
            <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
              <lucide-icon [img]="CarIcon" [size]="16" class="text-white"></lucide-icon>
            </div>
            <span class="text-lg font-bold text-white tracking-tight">
              Kar<span class="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Flow</span>
            </span>
            @if (subscriptionPlan(); as plan) {
              <span class="ml-auto px-2 py-0.5 text-[10px] font-bold rounded-md shrink-0"
                    [class]="planBadgeClasses(plan)">
                {{ planLabel(plan) }}
              </span>
            }
          </div>
        } @else {
          <div class="w-8 h-8 mx-auto rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <lucide-icon [img]="CarIcon" [size]="16" class="text-white"></lucide-icon>
          </div>
        }
      </div>

      <!-- Navigation -->
      <nav class="flex-1 overflow-y-auto py-4 px-3">
        @for (section of visibleSections(); track section.label) {
          @if (!collapsed()) {
            <p class="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500 px-3 mb-2 mt-5 first:mt-0">
              {{ section.label }}
            </p>
          } @else {
            <div class="h-px bg-white/5 mx-2 my-3"></div>
          }
          @for (item of section.items; track item.route) {
            <a [routerLink]="item.route"
               routerLinkActive="sidebar-active"
               [routerLinkActiveOptions]="{exact: false}"
               class="group flex items-center gap-3 rounded-xl mb-0.5 text-slate-400 hover:text-white hover:bg-white/[0.06] transition-all duration-200 cursor-pointer relative"
               [class]="collapsed() ? 'px-0 py-2.5 justify-center' : 'px-3 py-2.5'">
              <div class="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-blue-500 opacity-0 transition-opacity duration-200 active-bar"></div>
              <div class="relative shrink-0">
                <lucide-icon [img]="item.icon" [size]="20" class="transition-colors duration-200"></lucide-icon>
                @if (item.route === '/backoffice/settings' && subscriptionAlert()) {
                  <span class="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-900"></span>
                }
              </div>
              @if (!collapsed()) {
                <span class="text-[13px] font-medium">{{ item.label }}</span>
                @if (item.badge) {
                  <span class="ml-auto relative flex items-center justify-center w-5 h-5">
                    <span class="absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-30 animate-ping"></span>
                    <span class="relative flex items-center justify-center text-[10px] font-bold bg-rose-500 text-white rounded-full w-5 h-5">{{ item.badge }}</span>
                  </span>
                }
              }
            </a>
          }
        }
      </nav>

      <!-- Collapse toggle -->
      <div class="px-3 py-2 border-t border-white/5">
        <button (click)="sidebarService.toggle()"
                class="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all duration-200 btn-press">
          @if (collapsed()) {
            <lucide-icon [img]="ChevronRightIcon" [size]="18"></lucide-icon>
          } @else {
            <lucide-icon [img]="ChevronLeftIcon" [size]="18"></lucide-icon>
            <span class="text-xs font-medium">Réduire</span>
          }
        </button>
      </div>

      <!-- User -->
      <div class="px-3 py-3 border-t border-white/5">
        <div class="flex items-center gap-3" [class.justify-center]="collapsed()">
          <div class="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-lg shadow-blue-500/20">
            {{ initials() }}
          </div>
          @if (!collapsed()) {
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-white truncate">{{ authService.username() }}</p>
              <p class="text-[11px] text-slate-500 truncate">{{ roleLabel() }}</p>
            </div>
            <button (click)="authService.logout()" title="Déconnexion"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-white/5 transition-all duration-200">
              <lucide-icon [img]="LogOutIcon" [size]="16"></lucide-icon>
            </button>
          }
        </div>
      </div>
    </aside>
  `,
  styles: [`
    :host ::ng-deep .sidebar-active {
      background: linear-gradient(90deg, rgba(59,130,246,0.12) 0%, transparent 100%) !important;
      color: white !important;
    }
    :host ::ng-deep .sidebar-active .active-bar { opacity: 1 !important; }
  `]
})
export class SidebarComponent implements OnInit {
  authService = inject(AuthService);
  private api = inject(ApiService);
  sidebarService = inject(SidebarService);
  collapsed = this.sidebarService.collapsed;

  subscriptionPlan = signal<string | null>(null);
  subscriptionStatus = signal<string | null>(null);
  subscriptionAlert = computed(() => {
    const s = this.subscriptionStatus();
    return s === 'EXPIRED' || s === 'SUSPENDED';
  });

  CarIcon = Car; CrownIcon = Crown; ChevronLeftIcon = ChevronLeft; ChevronRightIcon = ChevronRight; LogOutIcon = LogOut;

  private sections: NavSection[] = [
    { label: 'Principal', items: [
      { label: 'Tableau de bord', icon: BarChart3, route: '/backoffice/dashboard', permission: 'DASHBOARD_VIEW' },
    ]},
    { label: 'Gestion', items: [
      { label: 'Réservations', icon: CalendarCheck, route: '/backoffice/reservations', permission: 'RENTAL_MANAGE' },
      { label: 'Locations', icon: FileText, route: '/backoffice/rentals', permission: 'RENTAL_MANAGE' },
      { label: 'Factures', icon: CreditCard, route: '/backoffice/billing', permission: 'INVOICE_MANAGE' },
      { label: 'Clients', icon: Users, route: '/backoffice/clients', permission: 'CLIENT_READ' },
      { label: 'Véhicules', icon: Car, route: '/backoffice/vehicles', permission: 'VEHICLE_READ' },
    ]},
    { label: 'Support', items: [
      { label: 'Réclamations', icon: AlertTriangle, route: '/backoffice/claims', badge: 3 },
      { label: 'Paramètres', icon: Settings, route: '/backoffice/settings', permission: 'SETTINGS_MANAGE' },
    ]}
  ];

  visibleSections = computed(() =>
    this.sections.map(s => ({ ...s, items: s.items.filter(i => !i.permission || this.authService.hasPermission(i.permission)) }))
      .filter(s => s.items.length > 0)
  );

  ngOnInit(): void {
    this.api.get<any>('/subscription').pipe(
      catchError(() => of(null))
    ).subscribe(sub => {
      if (sub) {
        this.subscriptionPlan.set(sub.plan);
        this.subscriptionStatus.set(sub.status);
      }
    });
  }

  planLabel(plan: string): string {
    return SUBSCRIPTION_PLAN[plan]?.label ?? plan;
  }

  planBadgeClasses(plan: string): string {
    const meta = SUBSCRIPTION_PLAN[plan];
    if (!meta) return 'bg-slate-700 text-slate-300';
    if (plan === 'TRIAL') return 'bg-amber-500/20 text-amber-400';
    if (plan === 'PRO') return 'bg-blue-500/20 text-blue-400';
    if (plan === 'MAX') return 'bg-violet-500/20 text-violet-400';
    return 'bg-slate-700 text-slate-300';
  }

  initials(): string { return (this.authService.username() || '??').substring(0, 2).toUpperCase(); }

  roleLabel(): string {
    const r = this.authService.roles();
    return r.includes('OWNER') ? 'Propriétaire' : r.includes('ADMIN') ? 'Administrateur' : r.includes('AGENT') ? 'Agent' : '';
  }
}
