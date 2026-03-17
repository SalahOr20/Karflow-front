import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Car, Home, ArrowLeft } from 'lucide-angular';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <div class="pt-20 min-h-screen bg-white flex items-center justify-center">
      <div class="text-center px-4 py-20">
        <!-- Illustration -->
        <div class="relative inline-block mb-8">
          <div class="text-[160px] font-extrabold text-slate-100 leading-none select-none">404</div>
          <div class="absolute inset-0 flex items-center justify-center">
            <div class="w-20 h-20 rounded-2xl bg-blue-50 flex items-center justify-center fo-float">
              <lucide-icon [img]="CarIcon" [size]="40" class="text-blue-400"></lucide-icon>
            </div>
          </div>
        </div>

        <h1 class="text-3xl font-extrabold text-slate-900 mb-3">Page introuvable</h1>
        <p class="text-slate-500 mb-8 max-w-md mx-auto">
          Oops ! La page que vous cherchez n'existe pas ou a ete deplacee.
        </p>

        <div class="flex items-center justify-center gap-4">
          <a routerLink="/" class="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 btn-press">
            <lucide-icon [img]="HomeIcon" [size]="16"></lucide-icon>
            Retour a l'accueil
          </a>
          <button onclick="history.back()" class="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
            <lucide-icon [img]="ArrowLeftIcon" [size]="16"></lucide-icon>
            Page precedente
          </button>
        </div>
      </div>
    </div>
  `
})
export class NotFoundComponent {
  CarIcon = Car; HomeIcon = Home; ArrowLeftIcon = ArrowLeft;
}
