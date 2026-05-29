import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide whitespace-nowrap"
          [class]="badgeClass">
      <span class="w-1.5 h-1.5 rounded-full shrink-0" [class]="dotClass"></span>
      {{ label || statusLabel }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input() status = '';
  @Input() label = '';

  private config: Record<string, { bg: string; text: string; dot: string; label: string }> = {
    // Vehicle
    AVAILABLE:      { bg: 'bg-emerald-50',  text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Disponible' },
    RENTED:         { bg: 'bg-blue-50',     text: 'text-blue-700',    dot: 'bg-blue-500',    label: 'Loué' },
    MAINTENANCE:    { bg: 'bg-amber-50',    text: 'text-amber-700',   dot: 'bg-amber-500',   label: 'Maintenance' },
    GARAGE:         { bg: 'bg-orange-50',   text: 'text-orange-700',  dot: 'bg-orange-500',  label: 'Garage' },
    DECOMMISSIONED: { bg: 'bg-gray-100',    text: 'text-gray-500',    dot: 'bg-gray-400',    label: 'Retiré' },
    // Rental
    ACTIVE:         { bg: 'bg-blue-50',     text: 'text-blue-700',    dot: 'bg-blue-500',    label: 'Active' },
    RESERVED:       { bg: 'bg-violet-50',   text: 'text-violet-700',  dot: 'bg-violet-500',  label: 'Réservée' },
    RETURNED:       { bg: 'bg-emerald-50',  text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Retournée' },
    COMPLETED:      { bg: 'bg-emerald-50',  text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Terminée' },
    CANCELLED:      { bg: 'bg-gray-100',    text: 'text-gray-500',    dot: 'bg-gray-400',    label: 'Annulée' },
    OVERDUE:        { bg: 'bg-rose-50',     text: 'text-rose-700',    dot: 'bg-rose-500',    label: 'En retard' },
    // Invoice
    DRAFT:          { bg: 'bg-gray-100',    text: 'text-gray-500',    dot: 'bg-gray-400',    label: 'Brouillon' },
    ISSUED:         { bg: 'bg-blue-50',     text: 'text-blue-700',    dot: 'bg-blue-500',    label: 'Émise' },
    SENT:           { bg: 'bg-blue-50',     text: 'text-blue-700',    dot: 'bg-blue-500',    label: 'Envoyée' },
    PAID:           { bg: 'bg-emerald-50',  text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Payée' },
    OVERDUE_INV:    { bg: 'bg-rose-50',     text: 'text-rose-700',    dot: 'bg-rose-500',    label: 'En retard' },
    OPEN:           { bg: 'bg-amber-50',    text: 'text-amber-700',   dot: 'bg-amber-500',   label: 'Ouverte' },
    // Claims
    IN_PROGRESS:    { bg: 'bg-blue-50',     text: 'text-blue-700',    dot: 'bg-blue-500',    label: 'En cours' },
    RESOLVED:       { bg: 'bg-emerald-50',  text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Résolue' },
    CLOSED:         { bg: 'bg-gray-100',    text: 'text-gray-500',    dot: 'bg-gray-400',    label: 'Fermée' },
    // Reservation
    PENDING:        { bg: 'bg-amber-50',    text: 'text-amber-700',   dot: 'bg-amber-500',   label: 'En attente' },
    CONFIRMED:      { bg: 'bg-blue-50',     text: 'text-blue-700',    dot: 'bg-blue-500',    label: 'Confirmée' },
    CONVERTED:      { bg: 'bg-emerald-50',  text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Convertie' },
    // Priority
    LOW:            { bg: 'bg-gray-100',    text: 'text-gray-500',    dot: 'bg-gray-400',    label: 'Basse' },
    MEDIUM:         { bg: 'bg-amber-50',    text: 'text-amber-700',   dot: 'bg-amber-500',   label: 'Moyenne' },
    HIGH:           { bg: 'bg-orange-50',   text: 'text-orange-700',  dot: 'bg-orange-500',  label: 'Haute' },
    URGENT:         { bg: 'bg-rose-50',     text: 'text-rose-700',    dot: 'bg-rose-500',    label: 'Urgente' },
    // Subscription
    TRIAL:          { bg: 'bg-violet-50',   text: 'text-violet-700',  dot: 'bg-violet-500',  label: 'Essai' },
    SUSPENDED:      { bg: 'bg-rose-50',     text: 'text-rose-700',    dot: 'bg-rose-500',    label: 'Suspendu' },
    EXPIRED:        { bg: 'bg-gray-100',    text: 'text-gray-500',    dot: 'bg-gray-400',    label: 'Expiré' },
  };

  get badgeClass(): string {
    const c = this.config[this.status];
    return c ? `${c.bg} ${c.text}` : 'bg-gray-100 text-gray-500';
  }

  get dotClass(): string {
    return this.config[this.status]?.dot || 'bg-gray-400';
  }

  get statusLabel(): string {
    return this.config[this.status]?.label || this.status;
  }
}
