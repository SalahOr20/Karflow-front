import { Component, inject } from '@angular/core';
import { ToastService, Toast } from '../../services/toast.service';
import { LucideAngularModule, CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-angular';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="fixed top-4 right-4 z-50 flex flex-col gap-2 w-80">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border animate-slide-in-right"
             [class]="toastClasses(toast.type)">
          <lucide-icon [img]="toastIcon(toast.type)" [size]="18"></lucide-icon>
          <span class="text-sm font-medium flex-1">{{ toast.message }}</span>
          <button (click)="toastService.remove(toast.id)" class="opacity-60 hover:opacity-100">
            <lucide-icon [img]="XIcon" [size]="14"></lucide-icon>
          </button>
        </div>
      }
    </div>
  `
})
export class ToastComponent {
  toastService = inject(ToastService);

  XIcon = X;
  private icons = { success: CheckCircle, error: XCircle, warning: AlertTriangle, info: Info };

  toastIcon(type: Toast['type']) {
    return this.icons[type];
  }

  toastClasses(type: Toast['type']): string {
    const map: Record<string, string> = {
      success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
      error:   'bg-rose-50 border-rose-200 text-rose-800',
      warning: 'bg-amber-50 border-amber-200 text-amber-800',
      info:    'bg-blue-50 border-blue-200 text-blue-800',
    };
    return map[type] || '';
  }
}
