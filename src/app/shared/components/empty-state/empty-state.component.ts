import { Component, Input } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="flex flex-col items-center justify-center py-20 animate-fade-in-up">
      <div class="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
        <lucide-icon [img]="icon" [size]="28" class="text-slate-300"></lucide-icon>
      </div>
      <p class="text-lg font-semibold text-slate-400">{{ title }}</p>
      @if (subtitle) {
        <p class="text-sm text-slate-300 mt-1">{{ subtitle }}</p>
      }
    </div>
  `
})
export class EmptyStateComponent {
  @Input() icon: any;
  @Input() title = 'Aucune donnée';
  @Input() subtitle = '';
}
