import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LucideAngularModule, Car, Building2, User, Mail, Lock, Phone, Loader2 } from 'lucide-angular';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 px-6 py-12">
      <div class="w-full max-w-lg animate-fade-in-up">
        <div class="text-center mb-10">
          <div class="flex items-center justify-center gap-2.5 mb-6">
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-2xl shadow-blue-500/30">
              <lucide-icon [img]="CarIcon" [size]="24" class="text-white"></lucide-icon>
            </div>
            <span class="text-3xl font-bold text-slate-800">
              Kar<span class="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">Flow</span>
            </span>
          </div>
          <h2 class="text-2xl font-bold text-slate-800 mb-1">Créez votre agence</h2>
          <p class="text-slate-400">Démarrez en quelques secondes</p>
        </div>

        @if (error()) {
          <div class="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-xl mb-6 text-sm font-medium">
            {{ error() }}
          </div>
        }

        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          <form [formGroup]="registerForm" (ngSubmit)="onRegister()" class="space-y-4">
            <div>
              <label class="block text-sm font-semibold text-slate-600 mb-2">Nom de l'agence</label>
              <div class="relative">
                <lucide-icon [img]="BuildingIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                <input type="text" formControlName="organisationName"
                       class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                       placeholder="Mon Agence" />
              </div>
              @if (registerForm.get('organisationName')?.invalid && registerForm.get('organisationName')?.touched) {
                <p class="text-xs text-red-500 mt-1">Nom de l'agence requis (2 caractères minimum)</p>
              }
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-600 mb-2">Nom d'utilisateur</label>
              <div class="relative">
                <lucide-icon [img]="UserIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                <input type="text" formControlName="username"
                       class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                       placeholder="johndoe" />
              </div>
              @if (registerForm.get('username')?.invalid && registerForm.get('username')?.touched) {
                <p class="text-xs text-red-500 mt-1">Nom d'utilisateur requis (3 caractères minimum)</p>
              }
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-600 mb-2">Email</label>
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
              <label class="block text-sm font-semibold text-slate-600 mb-2">Mot de passe</label>
              <div class="relative">
                <lucide-icon [img]="LockIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                <input type="password" formControlName="password"
                       class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                       placeholder="8 caractères minimum" />
              </div>
              @if (registerForm.get('password')?.invalid && registerForm.get('password')?.touched) {
                <p class="text-xs text-red-500 mt-1">Mot de passe requis (8 caractères minimum)</p>
              }
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-600 mb-2">Téléphone</label>
              <div class="relative">
                <lucide-icon [img]="PhoneIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                <input type="tel" formControlName="phone"
                       class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                       placeholder="0600000000" />
              </div>
            </div>

            <button type="submit" [disabled]="loading()"
                    class="w-full py-3 mt-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold text-sm
                           hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 transition-all duration-200 btn-press
                           shadow-lg shadow-blue-500/25">
              @if (loading()) {
                <lucide-icon [img]="LoaderIcon" [size]="18" class="inline animate-spin mr-2"></lucide-icon>
              }
              Créer mon agence
            </button>
          </form>
        </div>

        <p class="text-center text-sm text-slate-400 mt-6">
          Déjà un compte ?
          <a routerLink="/login" class="text-blue-500 font-semibold hover:text-blue-600 transition-colors">Se connecter</a>
        </p>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  CarIcon = Car; BuildingIcon = Building2; UserIcon = User; MailIcon = Mail; LockIcon = Lock; PhoneIcon = Phone; LoaderIcon = Loader2;

  registerForm = this.fb.group({
    organisationName: ['', [Validators.required, Validators.minLength(2)]],
    username: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    phone: ['']
  });

  loading = signal(false);
  error = signal('');

  onRegister(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    const { username, email, password, phone, organisationName } = this.registerForm.value;
    this.authService.register({
      username: username!, email: email!, password: password!,
      phone: phone || undefined, organisationName: organisationName!
    }).subscribe({
      next: () => this.router.navigate(['/backoffice/dashboard']),
      error: (err) => { this.loading.set(false); this.error.set(err.error?.message || "Erreur lors de l'inscription"); }
    });
  }
}
