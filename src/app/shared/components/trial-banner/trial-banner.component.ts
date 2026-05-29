import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { LucideAngularModule, Clock, AlertTriangle, Crown } from 'lucide-angular';
import { ApiService } from '../../../core/services/api.service';
import { catchError, of } from 'rxjs';

interface SubscriptionInfo {
  plan: string;
  status: string;
  trialDaysRemaining?: number;
  startDate?: string;
  endDate?: string;
}

@Component({
  selector: 'app-trial-banner',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    @if (bannerConfig(); as cfg) {
      <div class="sticky z-40 px-4 py-3 flex items-center justify-between gap-4 text-sm font-medium shadow-sm"
           [class]="cfg.classes">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-full flex items-center justify-center bg-white/20 backdrop-blur-sm">
            <lucide-icon [img]="cfg.icon" [size]="16" class="text-current"></lucide-icon>
          </div>
          <div>
            <span class="font-bold">{{ cfg.title }}</span>
            <span class="opacity-90 ml-1">{{ cfg.message }}</span>
          </div>
        </div>
        <button (click)="goToSubscription()"
                class="shrink-0 px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 hover:scale-105"
                [class]="cfg.btnClasses">
          Choisir un plan &rarr;
        </button>
      </div>
    }
  `
})
export class TrialBannerComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);

  ClockIcon = Clock;
  AlertTriangleIcon = AlertTriangle;
  CrownIcon = Crown;

  subscription = signal<SubscriptionInfo | null>(null);

  bannerConfig = computed(() => {
    const sub = this.subscription();
    if (!sub) return null;

    const status = sub.status;
    const plan = sub.plan;
    const days = sub.trialDaysRemaining ?? 0;

    if (status === 'ACTIVE' && plan !== 'TRIAL') return null;

    if (status === 'TRIAL' || (plan === 'TRIAL' && status === 'ACTIVE')) {
      if (days > 5) {
        return {
          title: 'Essai gratuit',
          message: `\u2014 Il vous reste ${days} jours`,
          icon: this.ClockIcon,
          classes: 'bg-gradient-to-r from-amber-500 to-amber-400 text-white',
          btnClasses: 'bg-white text-amber-700 hover:bg-amber-50',
        };
      } else {
        return {
          title: 'Attention',
          message: `\u2014 Votre essai expire dans ${days} jour${days > 1 ? 's' : ''}`,
          icon: this.AlertTriangleIcon,
          classes: 'bg-gradient-to-r from-red-600 to-red-500 text-white',
          btnClasses: 'bg-white text-red-700 hover:bg-red-50',
        };
      }
    }

    if (status === 'EXPIRED') {
      return {
        title: 'Votre essai a expir\u00e9',
        message: '\u2014 Choisissez un plan pour continuer',
        icon: this.CrownIcon,
        classes: 'bg-red-600 text-white',
        btnClasses: 'bg-white text-red-700 hover:bg-red-50',
      };
    }

    if (status === 'SUSPENDED') {
      return {
        title: 'Abonnement suspendu',
        message: '\u2014 Mettez \u00e0 jour votre paiement',
        icon: this.AlertTriangleIcon,
        classes: 'bg-red-600 text-white',
        btnClasses: 'bg-white text-red-700 hover:bg-red-50',
      };
    }

    return null;
  });

  ngOnInit(): void {
    this.api.get<SubscriptionInfo>('/subscription').pipe(
      catchError(() => of(null))
    ).subscribe(sub => {
      if (sub) this.subscription.set(sub);
    });
  }

  goToSubscription(): void {
    this.router.navigate(['/backoffice/subscription']);
  }
}
