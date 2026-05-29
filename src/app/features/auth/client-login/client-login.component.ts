import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { TokenService } from '../../../core/services/token.service';
import { AuthService } from '../../../core/services/auth.service';
import { ApiResponse, AuthResponse } from '../../../core/models';
import { environment } from '../../../../environments/environment';
import { LucideAngularModule, Car, Mail, Lock, Loader2 } from 'lucide-angular';
import { tap } from 'rxjs';

@Component({
  selector: 'app-client-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule],
  template: `
    <div class="min-h-screen flex">
      <!-- Left panel - branding -->
      <div class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 relative overflow-hidden">
        <div class="absolute inset-0 opacity-10">
          <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500 rounded-full filter blur-3xl"></div>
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
            Louez votre vehicule<br>
            <span class="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">en quelques clics</span>
          </h1>
          <p class="text-lg text-slate-400 max-w-md">
            Reservez facilement votre voiture de location. Choisissez, reservez et profitez de la route.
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

          <h2 class="text-2xl font-bold text-slate-800 mb-1">Espace Client</h2>
          <p class="text-slate-400 mb-8">Connectez-vous a votre compte client</p>

          @if (error()) {
            <div class="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-xl mb-6 text-sm font-medium animate-fade-in-up">
              {{ error() }}
            </div>
          }

          <form [formGroup]="loginForm" (ngSubmit)="onLogin()" class="space-y-5">
            <div>
              <label class="block text-sm font-semibold text-slate-600 mb-2">Email</label>
              <div class="relative">
                <lucide-icon [img]="MailIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                <input type="email" formControlName="email"
                       class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm
                              focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                       placeholder="votre@email.com" />
              </div>
              @if (loginForm.get('email')?.invalid && loginForm.get('email')?.touched) {
                <p class="text-xs text-red-500 mt-1">Email invalide</p>
              }
            </div>

            <div>
              <label class="block text-sm font-semibold text-slate-600 mb-2">Mot de passe</label>
              <div class="relative">
                <lucide-icon [img]="LockIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                <input type="password" formControlName="password"
                       class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm
                              focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                       placeholder="••••••••" />
              </div>
              @if (loginForm.get('password')?.invalid && loginForm.get('password')?.touched) {
                <p class="text-xs text-red-500 mt-1">Mot de passe requis (6 caracteres minimum)</p>
              }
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

          <div class="text-right mt-2">
            <a routerLink="/forgot-password" class="text-sm text-blue-500 font-semibold hover:text-blue-600 transition-colors">
              Mot de passe oublie ?
            </a>
          </div>

          <p class="text-center text-sm text-slate-400 mt-8">
            Pas encore de compte ?
            <a routerLink="/client-register" class="text-blue-500 font-semibold hover:text-blue-600 transition-colors">
              Creer un compte
            </a>
          </p>

          <div class="text-center mt-4">
            <a routerLink="/login" class="text-sm text-slate-400 hover:text-slate-600 transition-colors">
              Vous etes une agence ? <span class="text-blue-500 font-semibold">Espace agence</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ClientLoginComponent {
  private http = inject(HttpClient);
  private tokenService = inject(TokenService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  CarIcon = Car; MailIcon = Mail; LockIcon = Lock; LoaderIcon = Loader2;

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  loading = signal(false);
  error = signal('');

  onLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    const { email, password } = this.loginForm.value;

    this.http.post<ApiResponse<AuthResponse>>(
      `${environment.apiUrl}/public/client-auth/login`,
      { email: email!, password: password! }
    ).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.tokenService.saveTokens(res.data);
        }
      })
    ).subscribe({
      next: () => {
        this.router.navigate(['/account']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Email ou mot de passe incorrect');
      }
    });
  }
}
