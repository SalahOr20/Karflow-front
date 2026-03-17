import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LucideAngularModule, Car, Mail, Lock, Loader2 } from 'lucide-angular';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule],
  template: `
    <div class="min-h-screen flex">
      <!-- Left panel - branding -->
      <div class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
        <div class="absolute inset-0 opacity-10">
          <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl"></div>
          <div class="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500 rounded-full filter blur-3xl"></div>
        </div>
        <div class="relative z-10 flex flex-col justify-center px-16">
          <div class="flex items-center gap-3 mb-8">
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-2xl shadow-blue-500/30">
              <lucide-icon [img]="CarIcon" [size]="24" class="text-white"></lucide-icon>
            </div>
            <span class="text-3xl font-bold text-white">
              Kar<span class="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Flow</span>
            </span>
          </div>
          <h1 class="text-4xl font-bold text-white leading-tight mb-4">
            Gérez votre flotte<br>
            <span class="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">en toute simplicité</span>
          </h1>
          <p class="text-lg text-slate-400 max-w-md">
            La plateforme SaaS moderne pour les agences de location de voitures.
            Véhicules, clients, locations, facturation — tout en un.
          </p>
        </div>
      </div>

      <!-- Right panel - form -->
      <div class="flex-1 flex items-center justify-center bg-slate-50 px-6">
        <div class="w-full max-w-md animate-fade-in-up">
          <!-- Mobile logo -->
          <div class="flex items-center gap-2.5 mb-10 lg:hidden">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <lucide-icon [img]="CarIcon" [size]="20" class="text-white"></lucide-icon>
            </div>
            <span class="text-2xl font-bold text-slate-800">
              Kar<span class="text-blue-500">Flow</span>
            </span>
          </div>

          <h2 class="text-2xl font-bold text-slate-800 mb-1">Bon retour</h2>
          <p class="text-slate-400 mb-8">Connectez-vous à votre espace</p>

          @if (error()) {
            <div class="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-xl mb-6 text-sm font-medium animate-fade-in-up">
              {{ error() }}
            </div>
          }

          <form (ngSubmit)="onLogin()" class="space-y-5">
            <div>
              <label class="block text-sm font-semibold text-slate-600 mb-2">Email</label>
              <div class="relative">
                <lucide-icon [img]="MailIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                <input type="email" [(ngModel)]="email" name="email" required
                       class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm
                              focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                       placeholder="votre@email.com" />
              </div>
            </div>

            <div>
              <label class="block text-sm font-semibold text-slate-600 mb-2">Mot de passe</label>
              <div class="relative">
                <lucide-icon [img]="LockIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                <input type="password" [(ngModel)]="password" name="password" required
                       class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm
                              focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                       placeholder="••••••••" />
              </div>
            </div>

            <button type="submit" [disabled]="loading()"
                    class="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold text-sm
                           hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 transition-all duration-200 btn-press
                           shadow-lg shadow-blue-500/25">
              @if (loading()) {
                <lucide-icon [img]="LoaderIcon" [size]="18" class="inline animate-spin mr-2"></lucide-icon>
              }
              Se connecter
            </button>
          </form>

          <p class="text-center text-sm text-slate-400 mt-8">
            Pas encore de compte ?
            <a routerLink="/register" class="text-blue-500 font-semibold hover:text-blue-600 transition-colors">
              Créer une agence
            </a>
          </p>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  CarIcon = Car; MailIcon = Mail; LockIcon = Lock; LoaderIcon = Loader2;

  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  onLogin(): void {
    this.loading.set(true);
    this.error.set('');
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: () => this.router.navigate(['/backoffice/dashboard']),
      error: (err) => { this.loading.set(false); this.error.set(err.error?.message || 'Email ou mot de passe incorrect'); }
    });
  }
}
