import { Component, Input } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="bg-white rounded-2xl p-5 hover-lift cursor-default border border-slate-100 group">
      <div class="flex items-start justify-between">
        <div>
          <p class="text-sm font-medium text-slate-400 mb-1">{{ label }}</p>
          <p class="text-3xl font-bold text-slate-800 tracking-tight">{{ value }}</p>
          @if (trend) {
            <div class="flex items-center gap-1 mt-2">
              <span class="text-xs font-semibold px-1.5 py-0.5 rounded-md"
                    [class]="trendUp ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'">
                {{ trendUp ? '↑' : '↓' }} {{ trend }}
              </span>
              <span class="text-[11px] text-slate-400">vs mois dernier</span>
            </div>
          }
        </div>
        <div class="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
             [class]="gradientClass">
          <lucide-icon [img]="icon" [size]="22" class="text-white"></lucide-icon>
        </div>
      </div>
    </div>
  `
})
export class StatCardComponent {
  @Input() icon: any;
  @Input() label = '';
  @Input() value: string | number = 0;
  @Input() trend = '';
  @Input() trendUp = true;
  @Input() color: 'blue' | 'emerald' | 'amber' | 'rose' | 'purple' | 'cyan' = 'blue';

  get gradientClass(): string {
    const map: Record<string, string> = {
      blue: 'bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/25',
      emerald: 'bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/25',
      amber: 'bg-gradient-to-br from-amber-500 to-amber-600 shadow-lg shadow-amber-500/25',
      rose: 'bg-gradient-to-br from-rose-500 to-rose-600 shadow-lg shadow-rose-500/25',
      purple: 'bg-gradient-to-br from-purple-500 to-purple-600 shadow-lg shadow-purple-500/25',
      cyan: 'bg-gradient-to-br from-cyan-500 to-cyan-600 shadow-lg shadow-cyan-500/25',
    };
    return map[this.color] || map['blue'];
  }
}
