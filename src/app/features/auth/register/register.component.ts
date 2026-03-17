import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LucideAngularModule, Car, Building2, User, Mail, Lock, Phone, Loader2 } from 'lucide-angular';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule],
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
          <form (ngSubmit)="onRegister()" class="space-y-4">
            <div>
              <label class="block text-sm font-semibold text-slate-600 mb-2">Nom de l'agence</label>
              <div class="relative">
                <lucide-icon [img]="BuildingIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                <input type="text" [(ngModel)]="organisationName" name="organisationName" required
                       class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                       placeholder="Mon Agence" />
              </div>
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-600 mb-2">Nom d'utilisateur</label>
              <div class="relative">
                <lucide-icon [img]="UserIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                <input type="text" [(ngModel)]="username" name="username" required
                       class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                       placeholder="johndoe" />
              </div>
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-600 mb-2">Email</label>
              <div class="relative">
                <lucide-icon [img]="MailIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                <input type="email" [(ngModel)]="email" name="email" required
                       class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                       placeholder="votre@email.com" />
              </div>
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-600 mb-2">Mot de passe</label>
              <div class="relative">
                <lucide-icon [img]="LockIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                <input type="password" [(ngModel)]="password" name="password" required minlength="8"
                       class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200"
                       placeholder="8 caractères minimum" />
              </div>
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-600 mb-2">Téléphone</label>
              <div class="relative">
                <lucide-icon [img]="PhoneIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
                <input type="tel" [(ngModel)]="phone" name="phone"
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

  CarIcon = Car; BuildingIcon = Building2; UserIcon = User; MailIcon = Mail; LockIcon = Lock; PhoneIcon = Phone; LoaderIcon = Loader2;

  organisationName = ''; username = ''; email = ''; password = ''; phone = '';
  loading = signal(false);
  error = signal('');

  onRegister(): void {
    this.loading.set(true);
    this.error.set('');
    this.authService.register({
      username: this.username, email: this.email, password: this.password,
      phone: this.phone || undefined, organisationName: this.organisationName
    }).subscribe({
      next: () => this.router.navigate(['/backoffice/dashboard']),
      error: (err) => { this.loading.set(false); this.error.set(err.error?.message || "Erreur lors de l'inscription"); }
    });
  }
}
