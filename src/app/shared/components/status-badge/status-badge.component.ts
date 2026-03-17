import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-wide uppercase"
          [class]="badgeClass">
      <span class="w-1.5 h-1.5 rounded-full" [class]="dotClass"></span>
      {{ label || statusLabel }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input() status = '';
  @Input() label = '';

  private config: Record<string, { bg: string; text: string; dot: string; label: string }> = {
    AVAILABLE:     { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Disponible' },
    RENTED:        { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500', label: 'Loué' },
    MAINTENANCE:   { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500', label: 'Maintenance' },
    GARAGE:        { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500', label: 'Garage' },
    DECOMMISSIONED:{ bg: 'bg-slate-50', text: 'text-slate-600', dot: 'bg-slate-400', label: 'Retiré' },
    ACTIVE:        { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500', label: 'Active' },
    RESERVED:      { bg: 'bg-purple-50', text: 'text-purple-700', dot: 'bg-purple-500', label: 'Réservée' },
    RETURNED:      { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Retournée' },
    CANCELLED:     { bg: 'bg-slate-50', text: 'text-slate-600', dot: 'bg-slate-400', label: 'Annulée' },
    OVERDUE:       { bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-500', label: 'En retard' },
    DRAFT:         { bg: 'bg-slate-50', text: 'text-slate-600', dot: 'bg-slate-400', label: 'Brouillon' },
    SENT:          { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500', label: 'Envoyée' },
    PAID:          { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Payée' },
    OPEN:          { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500', label: 'Ouverte' },
    IN_PROGRESS:   { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500', label: 'En cours' },
    RESOLVED:      { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Résolue' },
    CLOSED:        { bg: 'bg-slate-50', text: 'text-slate-600', dot: 'bg-slate-400', label: 'Fermée' },
    LOW:           { bg: 'bg-slate-50', text: 'text-slate-600', dot: 'bg-slate-400', label: 'Basse' },
    MEDIUM:        { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500', label: 'Moyenne' },
    HIGH:          { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500', label: 'Haute' },
    URGENT:        { bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-500', label: 'Urgente' },
  };

  get badgeClass(): string {
    const c = this.config[this.status];
    return c ? `${c.bg} ${c.text}` : 'bg-slate-50 text-slate-600';
  }

  get dotClass(): string {
    return this.config[this.status]?.dot || 'bg-slate-400';
  }

  get statusLabel(): string {
    return this.config[this.status]?.label || this.status;
  }
}
