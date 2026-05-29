import { Component, Input } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="kpi-card group cursor-default">
      <div class="flex items-start justify-between mb-4">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
             [class]="iconBgClass">
          <lucide-icon [img]="icon" [size]="19" [class]="iconColorClass"></lucide-icon>
        </div>
        @if (trend) {
          <span class="inline-flex items-center gap-0.5 text-[11px] font-bold px-2 py-0.5 rounded-full"
                [class]="trendUp ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'">
            {{ trendUp ? '↑' : '↓' }} {{ trend }}
          </span>
        }
      </div>
      <p class="text-[13px] font-medium text-gray-400 mb-1">{{ label }}</p>
      <p class="text-[28px] font-extrabold text-gray-900 tracking-tight leading-none">{{ value }}</p>
      @if (trend) {
        <p class="text-[11px] text-gray-400 mt-1">vs mois dernier</p>
      }
    </div>
  `
})
export class StatCardComponent {
  @Input() icon: any;
  @Input() label = '';
  @Input() value: string | number = 0;
  @Input() trend = '';
  @Input() trendUp = true;
  @Input() color: 'blue' | 'emerald' | 'amber' | 'rose' | 'purple' | 'cyan' | 'gray' = 'blue';

  get iconBgClass(): string {
    const map: Record<string, string> = {
      blue:    'bg-blue-50',
      emerald: 'bg-emerald-50',
      amber:   'bg-amber-50',
      rose:    'bg-rose-50',
      purple:  'bg-violet-50',
      cyan:    'bg-cyan-50',
      gray:    'bg-gray-100',
    };
    return map[this.color] || map['blue'];
  }

  get iconColorClass(): string {
    const map: Record<string, string> = {
      blue:    'text-blue-600',
      emerald: 'text-emerald-600',
      amber:   'text-amber-600',
      rose:    'text-rose-600',
      purple:  'text-violet-600',
      cyan:    'text-cyan-600',
      gray:    'text-gray-500',
    };
    return map[this.color] || map['blue'];
  }
}
