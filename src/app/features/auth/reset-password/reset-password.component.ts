import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { LucideAngularModule, Car, Lock, ArrowLeft, CheckCircle, Loader2 } from 'lucide-angular';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule],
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

          @if (success()) {
            <div class="text-center animate-fade-in-up">
              <div class="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <lucide-icon [img]="CheckCircleIcon" [size]="32" class="text-emerald-500"></lucide-icon>
              </div>
              <h2 class="text-2xl font-bold text-slate-800 mb-2">Mot de passe modifié</h2>
              <p class="text-slate-400 mb-6">Votre mot de passe a été réinitialisé avec succès. Redirection vers la page de connexion...</p>
              <a routerLink="/login" class="text-blue-500 font-semibold hover:text-blue-600 transition-colors inline-flex items-center gap-1">
                <lucide-icon [img]="ArrowLeftIcon" [size]="14"></lucide-icon>
                Aller à la connexion
              </a>
            </div>
          } @else {
            <h2 class="text-2xl font-bold text-slate-800 mb-1">Nouveau mot de passe</h2>
            <p class="text-slate-400 mb-8">Choisissez un nouveau mot de passe pour votre compte</p>

            @if (error()) {
              <div class="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-xl mb-6 text-sm font-medium animate-fade-in-up">
                {{ error() }}
              </div>
            }

            <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5">
              <div>
                <label class="block text-sm font-semibold text-slate-600 mb-2">Nouveau mot de passe</label>
                <div class="relative">
                  <lucide-icon [img]="LockIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                  <input type="password" formControlName="newPassword"
                         class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm
                                focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                         placeholder="••••••••" />
                </div>
                @if (form.get('newPassword')?.touched && form.get('newPassword')?.hasError('minlength')) {
                  <p class="text-rose-500 text-xs mt-1">Le mot de passe doit contenir au moins 8 caractères</p>
                }
              </div>

              <div>
                <label class="block text-sm font-semibold text-slate-600 mb-2">Confirmer le mot de passe</label>
                <div class="relative">
                  <lucide-icon [img]="LockIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                  <input type="password" formControlName="confirmPassword"
                         class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm
                                focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                         placeholder="••••••••" />
                </div>
                @if (form.get('confirmPassword')?.touched && form.hasError('passwordsMismatch')) {
                  <p class="text-rose-500 text-xs mt-1">Les mots de passe ne correspondent pas</p>
                }
              </div>

              <button type="submit" [disabled]="loading() || form.invalid"
                      class="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold text-sm
                             hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 transition-all duration-200 btn-press
                             shadow-lg shadow-blue-500/25">
                @if (loading()) {
                  <lucide-icon [img]="LoaderIcon" [size]="18" class="inline animate-spin mr-2"></lucide-icon>
                }
                Réinitialiser le mot de passe
              </button>
            </form>

            <p class="text-center text-sm text-slate-400 mt-8">
              <a routerLink="/login" class="text-blue-500 font-semibold hover:text-blue-600 transition-colors inline-flex items-center gap-1">
                <lucide-icon [img]="ArrowLeftIcon" [size]="14"></lucide-icon>
                Retour à la connexion
              </a>
            </p>
          }
        </div>
      </div>
    </div>
  `
})
export class ResetPasswordComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  CarIcon = Car; LockIcon = Lock; ArrowLeftIcon = ArrowLeft; CheckCircleIcon = CheckCircle; LoaderIcon = Loader2;

  private token = '';

  form = this.fb.nonNullable.group({
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: [this.passwordsMatchValidator] });

  loading = signal(false);
  error = signal('');
  success = signal(false);

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.token = params['token'] || '';
      if (!this.token) {
        this.error.set('Lien de réinitialisation invalide ou expiré.');
      }
    });
  }

  private passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('newPassword');
    const confirm = control.get('confirmPassword');
    if (password && confirm && password.value !== confirm.value) {
      return { passwordsMismatch: true };
    }
    return null;
  }

  onSubmit(): void {
    if (this.form.invalid || !this.token) return;

    this.loading.set(true);
    this.error.set('');

    this.http.post(`${environment.apiUrl}/auth/reset-password`, {
      token: this.token,
      newPassword: this.form.value.newPassword
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
        setTimeout(() => this.router.navigate(['/login']), 3000);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Le lien de réinitialisation est invalide ou a expiré.');
      }
    });
  }
}
