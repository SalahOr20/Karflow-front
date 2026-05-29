import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { TokenService } from '../../../core/services/token.service';
import { ApiResponse, AuthResponse } from '../../../core/models';
import { environment } from '../../../../environments/environment';
import { LucideAngularModule, Car, User, Mail, Lock, Phone, CreditCard, Loader2 } from 'lucide-angular';
import { tap } from 'rxjs';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password');
  const confirmPassword = control.get('confirmPassword');
  if (password && confirmPassword && password.value !== confirmPassword.value) {
    confirmPassword.setErrors({ passwordMismatch: true });
    return { passwordMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-client-register',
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
            Creez votre compte client et accedez a une large selection de vehicules de location.
          </p>
        </div>
      </div>

      <!-- Right panel - form -->
      <div class="flex-1 flex items-center justify-center bg-slate-50 px-6 py-12">
        <div class="w-full max-w-lg animate-fade-in-up">
          <!-- Mobile logo -->
          <div class="flex items-center gap-2.5 mb-10 lg:hidden">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <lucide-icon [img]="CarIcon" [size]="20" class="text-white"></lucide-icon>
            </div>
            <span class="text-2xl font-bold text-slate-800">
              Kar<span class="text-blue-500">Flow</span>
            </span>
          </div>

          <h2 class="text-2xl font-bold text-slate-800 mb-1">Creer un compte client</h2>
          <p class="text-slate-400 mb-8">Inscrivez-vous pour reserver un vehicule</p>

          @if (error()) {
            <div class="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-xl mb-6 text-sm font-medium">
              {{ error() }}
            </div>
          }

          <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <form [formGroup]="registerForm" (ngSubmit)="onRegister()" class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-semibold text-slate-600 mb-2">Prenom *</label>
                  <div class="relative">
                    <lucide-icon [img]="UserIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                    <input type="text" formControlName="firstName"
                           class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                           placeholder="Jean" />
                  </div>
                  @if (registerForm.get('firstName')?.invalid && registerForm.get('firstName')?.touched) {
                    <p class="text-xs text-red-500 mt-1">Prenom requis</p>
                  }
                </div>
                <div>
                  <label class="block text-sm font-semibold text-slate-600 mb-2">Nom *</label>
                  <div class="relative">
                    <lucide-icon [img]="UserIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                    <input type="text" formControlName="lastName"
                           class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                           placeholder="Dupont" />
                  </div>
                  @if (registerForm.get('lastName')?.invalid && registerForm.get('lastName')?.touched) {
                    <p class="text-xs text-red-500 mt-1">Nom requis</p>
                  }
                </div>
              </div>

              <div>
                <label class="block text-sm font-semibold text-slate-600 mb-2">Email *</label>
                <div class="relative">
                  <lucide-icon [img]="MailIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                  <input type="email" formControlName="email"
                         class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                         placeholder="votre@email.com" />
                </div>
                @if (registerForm.get('email')?.invalid && registerForm.get('email')?.touched) {
                  <p class="text-xs text-red-500 mt-1">Email invalide</p>
                }
              </div>

              <div>
                <label class="block text-sm font-semibold text-slate-600 mb-2">Telephone *</label>
                <div class="relative">
                  <lucide-icon [img]="PhoneIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                  <input type="tel" formControlName="phone"
                         class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                         placeholder="0600000000" />
                </div>
                @if (registerForm.get('phone')?.invalid && registerForm.get('phone')?.touched) {
                  <p class="text-xs text-red-500 mt-1">Telephone requis</p>
                }
              </div>

              <div>
                <label class="block text-sm font-semibold text-slate-600 mb-2">CIN</label>
                <div class="relative">
                  <lucide-icon [img]="CreditCardIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                  <input type="text" formControlName="cin"
                         class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                         placeholder="AB123456" />
                </div>
              </div>

              <div>
                <label class="block text-sm font-semibold text-slate-600 mb-2">Mot de passe *</label>
                <div class="relative">
                  <lucide-icon [img]="LockIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                  <input type="password" formControlName="password"
                         class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                         placeholder="8 caracteres minimum" />
                </div>
                @if (registerForm.get('password')?.invalid && registerForm.get('password')?.touched) {
                  <p class="text-xs text-red-500 mt-1">Mot de passe requis (8 caracteres minimum)</p>
                }
              </div>

              <div>
                <label class="block text-sm font-semibold text-slate-600 mb-2">Confirmer le mot de passe *</label>
                <div class="relative">
                  <lucide-icon [img]="LockIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                  <input type="password" formControlName="confirmPassword"
                         class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                         placeholder="••••••••" />
                </div>
                @if (registerForm.get('confirmPassword')?.hasError('passwordMismatch') && registerForm.get('confirmPassword')?.touched) {
                  <p class="text-xs text-red-500 mt-1">Les mots de passe ne correspondent pas</p>
                }
              </div>

              <button type="submit" [disabled]="loading()"
                      class="w-full py-3 mt-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold text-sm
                             hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 transition-all duration-200 btn-press
                             shadow-lg shadow-blue-500/25">
                @if (loading()) {
                  <lucide-icon [img]="LoaderIcon" [size]="18" class="inline animate-spin mr-2"></lucide-icon>
                }
                Creer mon compte
              </button>
            </form>
          </div>

          <p class="text-center text-sm text-slate-400 mt-6">
            Deja un compte ?
            <a routerLink="/client-login" class="text-blue-500 font-semibold hover:text-blue-600 transition-colors">Se connecter</a>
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
export class ClientRegisterComponent {
  private http = inject(HttpClient);
  private tokenService = inject(TokenService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  CarIcon = Car; UserIcon = User; MailIcon = Mail; LockIcon = Lock; PhoneIcon = Phone; CreditCardIcon = CreditCard; LoaderIcon = Loader2;

  registerForm = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required]],
    cin: [''],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: passwordMatchValidator });

  loading = signal(false);
  error = signal('');

  onRegister(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    const { firstName, lastName, email, phone, cin, password } = this.registerForm.value;

    this.http.post<ApiResponse<AuthResponse>>(
      `${environment.apiUrl}/public/client-auth/register`,
      { firstName: firstName!, lastName: lastName!, email: email!, phone: phone!, cin: cin || undefined, password: password! }
    ).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.tokenService.saveTokens(res.data);
        }
      })
    ).subscribe({
      next: () => this.router.navigate(['/account']),
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || "Erreur lors de l'inscription");
      }
    });
  }
}
