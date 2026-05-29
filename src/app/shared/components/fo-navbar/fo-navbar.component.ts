import { Component, inject, signal, HostListener } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { LucideAngularModule, Menu, X, User, LogOut, CalendarDays, ChevronDown } from 'lucide-angular';
import { TokenService } from '../../../core/services/token.service';

@Component({
  selector: 'app-fo-navbar',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <nav class="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
         [class]="scrolled() ? 'fo-navbar-scrolled shadow-sm' : 'bg-transparent'">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16 md:h-20">
          <!-- Logo -->
          <a routerLink="/" class="flex items-center gap-2 shrink-0">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center">
              <span class="text-white font-extrabold text-sm">K</span>
            </div>
            <span class="text-xl font-extrabold" [class]="scrolled() ? 'text-slate-900' : 'text-white'">
              Kar<span class="fo-gradient-text">Flow</span>
            </span>
          </a>

          <!-- Desktop Nav -->
          <div class="hidden md:flex items-center gap-8">
            <a routerLink="/search" class="text-sm font-semibold transition-colors duration-200"
               [class]="scrolled() ? 'text-slate-600 hover:text-blue-600' : 'text-white/80 hover:text-white'">
              Rechercher
            </a>
            <a routerLink="/agencies" class="text-sm font-semibold transition-colors duration-200"
               [class]="scrolled() ? 'text-slate-600 hover:text-blue-600' : 'text-white/80 hover:text-white'">
              Agences
            </a>
            <a href="#how-it-works" class="text-sm font-semibold transition-colors duration-200"
               [class]="scrolled() ? 'text-slate-600 hover:text-blue-600' : 'text-white/80 hover:text-white'">
              Comment ca marche
            </a>
            <a href="#cities" class="text-sm font-semibold transition-colors duration-200"
               [class]="scrolled() ? 'text-slate-600 hover:text-blue-600' : 'text-white/80 hover:text-white'">
              Villes
            </a>
            <a href="#contact" class="text-sm font-semibold transition-colors duration-200"
               [class]="scrolled() ? 'text-slate-600 hover:text-blue-600' : 'text-white/80 hover:text-white'">
              Contact
            </a>
          </div>

          <!-- Desktop Auth -->
          <div class="hidden md:flex items-center gap-3">
            @if (isLoggedIn()) {
              <div class="relative">
                <button (click)="toggleDropdown()" class="flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-200"
                        [class]="scrolled() ? 'text-slate-700 hover:bg-slate-100' : 'text-white hover:bg-white/10'">
                  <div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                    <lucide-icon [img]="UserIcon" [size]="15" class="text-white"></lucide-icon>
                  </div>
                  <span class="text-sm font-semibold">{{ username() }}</span>
                  <lucide-icon [img]="ChevronDownIcon" [size]="14"></lucide-icon>
                </button>
                @if (dropdownOpen()) {
                  <div class="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50"
                       style="animation: fo-scale-in 0.15s ease-out both;">
                    <a routerLink="/account/reservations" (click)="dropdownOpen.set(false)"
                       class="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                      <lucide-icon [img]="CalendarIcon" [size]="16" class="text-slate-400"></lucide-icon>
                      Mes reservations
                    </a>
                    <a routerLink="/account/profile" (click)="dropdownOpen.set(false)"
                       class="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                      <lucide-icon [img]="UserIcon" [size]="16" class="text-slate-400"></lucide-icon>
                      Profil
                    </a>
                    <hr class="my-1 border-slate-100" />
                    <button (click)="logout()" class="flex items-center gap-3 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 transition-colors w-full text-left">
                      <lucide-icon [img]="LogOutIcon" [size]="16"></lucide-icon>
                      Deconnexion
                    </button>
                  </div>
                }
              </div>
            } @else {
              <a routerLink="/login" class="px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-200"
                 [class]="scrolled() ? 'text-slate-700 hover:bg-slate-100' : 'text-white hover:bg-white/10'">
                Connexion
              </a>
              <a routerLink="/register" class="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-200 btn-press">
                Inscription
              </a>
            }
          </div>

          <!-- Mobile Hamburger -->
          <button (click)="mobileMenuOpen.set(!mobileMenuOpen())" class="md:hidden p-2 rounded-xl transition-colors"
                  [class]="scrolled() ? 'text-slate-700 hover:bg-slate-100' : 'text-white hover:bg-white/10'">
            <lucide-icon [img]="mobileMenuOpen() ? XIcon : MenuIcon" [size]="24"></lucide-icon>
          </button>
        </div>
      </div>

      <!-- Mobile Menu -->
      @if (mobileMenuOpen()) {
        <div class="md:hidden fixed inset-0 top-16 bg-white z-40" style="animation: fo-slide-down 0.2s ease-out both;">
          <div class="p-6 space-y-2">
            <a routerLink="/search" (click)="mobileMenuOpen.set(false)" class="block px-4 py-3 text-base font-semibold text-slate-700 rounded-xl hover:bg-slate-50">Rechercher</a>
            <a routerLink="/agencies" (click)="mobileMenuOpen.set(false)" class="block px-4 py-3 text-base font-semibold text-slate-700 rounded-xl hover:bg-slate-50">Agences</a>
            <a href="#how-it-works" (click)="mobileMenuOpen.set(false)" class="block px-4 py-3 text-base font-semibold text-slate-700 rounded-xl hover:bg-slate-50">Comment ca marche</a>
            <a href="#cities" (click)="mobileMenuOpen.set(false)" class="block px-4 py-3 text-base font-semibold text-slate-700 rounded-xl hover:bg-slate-50">Villes</a>
            <a href="#contact" (click)="mobileMenuOpen.set(false)" class="block px-4 py-3 text-base font-semibold text-slate-700 rounded-xl hover:bg-slate-50">Contact</a>
            <hr class="my-4 border-slate-100" />
            @if (isLoggedIn()) {
              <a routerLink="/account/reservations" (click)="mobileMenuOpen.set(false)" class="block px-4 py-3 text-base font-semibold text-slate-700 rounded-xl hover:bg-slate-50">Mes reservations</a>
              <a routerLink="/account/profile" (click)="mobileMenuOpen.set(false)" class="block px-4 py-3 text-base font-semibold text-slate-700 rounded-xl hover:bg-slate-50">Profil</a>
              <button (click)="logout()" class="block w-full text-left px-4 py-3 text-base font-semibold text-rose-600 rounded-xl hover:bg-rose-50">Deconnexion</button>
            } @else {
              <a routerLink="/login" (click)="mobileMenuOpen.set(false)" class="block px-4 py-3 text-base font-semibold text-slate-700 rounded-xl hover:bg-slate-50">Connexion</a>
              <a routerLink="/register" (click)="mobileMenuOpen.set(false)" class="block px-4 py-3 mt-2 text-center text-base font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl">Inscription</a>
            }
          </div>
        </div>
      }
    </nav>
  `
})
export class FoNavbarComponent {
  private tokenService = inject(TokenService);
  private router = inject(Router);

  MenuIcon = Menu; XIcon = X; UserIcon = User; LogOutIcon = LogOut; CalendarIcon = CalendarDays; ChevronDownIcon = ChevronDown;

  scrolled = signal(false);
  mobileMenuOpen = signal(false);
  dropdownOpen = signal(false);

  isLoggedIn = signal(this.tokenService.isLoggedIn());
  username = signal(this.tokenService.getUser()?.username || '');

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled.set(window.scrollY > 50);
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: Event): void {
    if (this.dropdownOpen() && !(e.target as HTMLElement).closest('.relative')) {
      this.dropdownOpen.set(false);
    }
  }

  toggleDropdown(): void {
    this.dropdownOpen.set(!this.dropdownOpen());
  }

  logout(): void {
    this.tokenService.clear();
    this.dropdownOpen.set(false);
    this.mobileMenuOpen.set(false);
    this.isLoggedIn.set(false);
    this.router.navigate(['/']);
  }
}
