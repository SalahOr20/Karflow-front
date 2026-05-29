import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { LucideAngularModule, Settings, Save, Clock, CreditCard, Mail, Shield, RefreshCw, CheckCircle } from 'lucide-angular';

interface ConfigItem {
  key: string;
  value: string;
  description: string;
}

interface ConfigGroup {
  title: string;
  icon: any;
  iconColor: string;
  iconBg: string;
  items: { key: string; label: string; type: 'number' | 'text' | 'price'; suffix?: string; description: string }[];
}

@Component({
  selector: 'app-platform-settings',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  template: `
    <div class="animate-fade-in-up">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Reglages</h1>
          <p class="text-sm text-slate-400 mt-1">Configuration globale de la plateforme KarFlow</p>
        </div>
        <button (click)="saveAll()"
                [disabled]="saving()"
                class="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl text-sm font-semibold btn-press shadow-lg shadow-purple-500/25 disabled:opacity-50 transition-all duration-200">
          @if (saving()) {
            <lucide-icon [img]="RefreshCwIcon" [size]="16" class="animate-spin"></lucide-icon>
            Enregistrement...
          } @else {
            <lucide-icon [img]="SaveIcon" [size]="16"></lucide-icon>
            Enregistrer
          }
        </button>
      </div>

      <!-- Success toast -->
      @if (saved()) {
        <div class="mb-6 flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 font-medium animate-fade-in-up">
          <lucide-icon [img]="CheckCircleIcon" [size]="18" class="text-emerald-500"></lucide-icon>
          Configuration enregistree avec succes
        </div>
      }

      <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
        @for (group of configGroups; track group.title) {
          <div class="bg-white rounded-2xl border border-slate-100 overflow-hidden hover-lift transition-all duration-200">
            <!-- Group header -->
            <div class="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl flex items-center justify-center" [class]="group.iconBg">
                <lucide-icon [img]="group.icon" [size]="18" [class]="group.iconColor"></lucide-icon>
              </div>
              <h3 class="text-sm font-bold text-slate-700">{{ group.title }}</h3>
            </div>

            <!-- Group items -->
            <div class="p-6 space-y-5">
              @for (item of group.items; track item.key) {
                <div>
                  <label class="block text-sm font-semibold text-slate-600 mb-1.5">{{ item.label }}</label>
                  <p class="text-xs text-slate-400 mb-2">{{ item.description }}</p>
                  <div class="relative">
                    @if (item.type === 'price') {
                      <input type="number" step="0.01" min="0"
                             [ngModel]="getConfigValue(item.key)"
                             (ngModelChange)="setConfigValue(item.key, $event)"
                             class="w-full px-4 py-3 pr-16 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all duration-200" />
                      <span class="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">MAD/mois</span>
                    } @else if (item.type === 'number') {
                      <input type="number" min="1" max="365"
                             [ngModel]="getConfigValue(item.key)"
                             (ngModelChange)="setConfigValue(item.key, $event)"
                             class="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all duration-200" />
                      @if (item.suffix) {
                        <span class="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">{{ item.suffix }}</span>
                      }
                    } @else {
                      <input type="text"
                             [ngModel]="getConfigValue(item.key)"
                             (ngModelChange)="setConfigValue(item.key, $event)"
                             class="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all duration-200" />
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        }
      </div>

      <!-- Preview -->
      <div class="mt-8 bg-gradient-to-r from-indigo-950 to-purple-950 rounded-2xl p-8 text-white">
        <h3 class="text-sm font-semibold text-purple-300 uppercase tracking-wider mb-6">Apercu des plans</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <!-- Trial -->
          <div class="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            <div class="flex items-center gap-2 mb-3">
              <lucide-icon [img]="ClockIcon" [size]="18" class="text-amber-400"></lucide-icon>
              <span class="text-sm font-bold text-amber-400">ESSAI GRATUIT</span>
            </div>
            <p class="text-3xl font-bold">{{ getConfigValue('trial.duration.days') || '20' }} <span class="text-sm font-normal text-white/60">jours</span></p>
            <p class="text-xs text-white/40 mt-2">Acces complet (MAX) pendant la periode d'essai</p>
            <p class="text-xs text-white/40 mt-1">Rappel a J-{{ getConfigValue('trial.reminder.days') || '5' }}</p>
          </div>

          <!-- Pro -->
          <div class="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            <div class="flex items-center gap-2 mb-3">
              <lucide-icon [img]="ShieldIcon" [size]="18" class="text-blue-400"></lucide-icon>
              <span class="text-sm font-bold text-blue-400">PRO</span>
            </div>
            <p class="text-3xl font-bold">{{ getConfigValue('plan.pro.monthly.price') || '299' }} <span class="text-sm font-normal text-white/60">MAD/mois</span></p>
            <p class="text-xs text-white/40 mt-2">Backoffice complet, pas de visibilite frontoffice</p>
          </div>

          <!-- Max -->
          <div class="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-violet-500/30 ring-1 ring-violet-500/20">
            <div class="flex items-center gap-2 mb-3">
              <lucide-icon [img]="CreditCardIcon" [size]="18" class="text-violet-400"></lucide-icon>
              <span class="text-sm font-bold text-violet-400">MAX</span>
              <span class="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 font-semibold">RECOMMANDE</span>
            </div>
            <p class="text-3xl font-bold">{{ getConfigValue('plan.max.monthly.price') || '599' }} <span class="text-sm font-normal text-white/60">MAD/mois</span></p>
            <p class="text-xs text-white/40 mt-2">Backoffice + frontoffice + reservations en ligne</p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PlatformSettingsComponent implements OnInit {
  private api = inject(ApiService);

  configs = signal<Record<string, string>>({});
  saving = signal(false);
  saved = signal(false);

  SettingsIcon = Settings; SaveIcon = Save; ClockIcon = Clock;
  CreditCardIcon = CreditCard; MailIcon = Mail; ShieldIcon = Shield;
  RefreshCwIcon = RefreshCw; CheckCircleIcon = CheckCircle;

  configGroups: ConfigGroup[] = [
    {
      title: 'Essai gratuit',
      icon: Clock,
      iconColor: 'text-amber-600',
      iconBg: 'bg-gradient-to-br from-amber-100 to-orange-100',
      items: [
        { key: 'trial.duration.days', label: 'Duree de l\'essai', type: 'number', suffix: 'jours', description: 'Nombre de jours d\'essai gratuit pour les nouvelles agences' },
        { key: 'trial.reminder.days', label: 'Rappel avant expiration', type: 'number', suffix: 'jours', description: 'Envoyer un email de rappel X jours avant la fin de l\'essai' },
      ]
    },
    {
      title: 'Tarification',
      icon: CreditCard,
      iconColor: 'text-violet-600',
      iconBg: 'bg-gradient-to-br from-violet-100 to-purple-100',
      items: [
        { key: 'plan.pro.monthly.price', label: 'Prix Plan Pro', type: 'price', description: 'Prix mensuel du plan Pro (backoffice uniquement)' },
        { key: 'plan.max.monthly.price', label: 'Prix Plan Max', type: 'price', description: 'Prix mensuel du plan Max (backoffice + frontoffice)' },
      ]
    },
    {
      title: 'Plateforme',
      icon: Settings,
      iconColor: 'text-blue-600',
      iconBg: 'bg-gradient-to-br from-blue-100 to-cyan-100',
      items: [
        { key: 'platform.name', label: 'Nom de la plateforme', type: 'text', description: 'Nom affiche dans les emails et l\'interface' },
        { key: 'platform.support.email', label: 'Email de support', type: 'text', description: 'Adresse email pour le support client' },
      ]
    },
    {
      title: 'Paiements',
      icon: Shield,
      iconColor: 'text-rose-600',
      iconBg: 'bg-gradient-to-br from-rose-100 to-pink-100',
      items: [
        { key: 'grace.period.days', label: 'Periode de grace', type: 'number', suffix: 'jours', description: 'Nombre de jours avant suspension apres un impaye' },
      ]
    },
  ];

  ngOnInit(): void {
    this.api.get<Array<{ key: string; value: string; description: string }>>('/platform/config').subscribe({
      next: items => {
        const map: Record<string, string> = {};
        items.forEach(i => map[i.key] = i.value);
        this.configs.set(map);
      },
      error: () => {}
    });
  }

  getConfigValue(key: string): string {
    return this.configs()[key] || '';
  }

  setConfigValue(key: string, value: string): void {
    this.configs.update(c => ({ ...c, [key]: String(value) }));
  }

  saveAll(): void {
    this.saving.set(true);
    this.api.put<void>('/platform/config', this.configs()).subscribe({
      next: () => {
        this.saving.set(false);
        this.saved.set(true);
        setTimeout(() => this.saved.set(false), 4000);
      },
      error: () => this.saving.set(false)
    });
  }
}
