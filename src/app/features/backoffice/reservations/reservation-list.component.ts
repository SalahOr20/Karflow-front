import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { LucideAngularModule, CalendarCheck, Check, X, ArrowRightCircle, FileText } from 'lucide-angular';

interface Reservation {
  id: string;
  clientFullName: string;
  clientEmail: string;
  vehicleModelName: string;
  vehicleLicensePlate: string;
  startDate: string;
  endDate: string;
  estimatedAmount: number;
  status: string;
  cancellationReason: string | null;
  createdAt: string;
}

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  imports: [DecimalPipe, DatePipe, FormsModule, RouterLink, StatusBadgeComponent, LucideAngularModule],
  template: `
    <div class="animate-fade-in-up">
      <!-- Header -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">Réservations</h1>
          <p class="text-sm text-gray-400 mt-0.5">Gestion des demandes de réservation clients</p>
        </div>
      </div>

      <!-- Filter pills -->
      <div class="flex gap-2 mb-6 flex-wrap">
        @for (f of statusFilters; track f.value) {
          <button (click)="filterByStatus(f.value)" class="filter-pill" [class.active]="activeFilter() === f.value">
            {{ f.label }}
            @if (f.value === 'PENDING' && pendingCount() > 0) {
              <span class="ml-1 inline-flex items-center justify-center w-4 h-4 text-[9px] font-bold bg-amber-500 text-white rounded-full">{{ pendingCount() }}</span>
            }
          </button>
        }
      </div>

      @if (reservations().length) {
        <div class="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
          <table class="kf-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Véhicule</th>
                <th>Dates</th>
                <th>Montant estimé</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (r of reservations(); track r.id) {
                <tr>
                  <td>
                    <p class="font-semibold text-gray-800 text-sm">{{ r.clientFullName }}</p>
                    <p class="text-xs text-gray-400 mt-0.5">{{ r.clientEmail }}</p>
                  </td>
                  <td>
                    <p class="text-sm text-gray-700 font-medium">{{ r.vehicleModelName }}</p>
                    <span class="font-mono text-[11px] bg-gray-100 px-1.5 py-0.5 rounded-md text-gray-500 mt-0.5 inline-block">{{ r.vehicleLicensePlate }}</span>
                  </td>
                  <td>
                    <p class="text-sm text-gray-700">{{ r.startDate }}</p>
                    <p class="text-xs text-gray-400">→ {{ r.endDate }}</p>
                  </td>
                  <td>
                    <p class="text-sm font-bold text-gray-900">{{ r.estimatedAmount | number:'1.0-0' }} <span class="text-xs font-normal text-gray-400">MAD</span></p>
                  </td>
                  <td>
                    <app-status-badge [status]="r.status" />
                  </td>
                  <td>
                    <div class="flex items-center gap-2 flex-wrap">
                      @if (r.status === 'PENDING') {
                        <button (click)="confirmReservation(r)"
                                class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-full hover:bg-emerald-100 transition-colors">
                          <lucide-icon [img]="CheckIcon" [size]="13"></lucide-icon> Confirmer
                        </button>
                        <button (click)="cancelReservation(r)"
                                class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 rounded-full hover:bg-rose-100 transition-colors">
                          <lucide-icon [img]="XIcon" [size]="13"></lucide-icon> Refuser
                        </button>
                      }
                      @if (r.status === 'CONFIRMED') {
                        <button (click)="convertToRental(r)"
                                class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-gray-900 rounded-full hover:bg-gray-800 transition-colors">
                          <lucide-icon [img]="ArrowRightCircleIcon" [size]="13"></lucide-icon> Convertir
                        </button>
                      }
                      @if (r.status === 'CANCELLED' && r.cancellationReason) {
                        <span class="text-xs text-gray-400 italic max-w-[120px] truncate" [title]="r.cancellationReason">{{ r.cancellationReason }}</span>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="bg-white rounded-2xl border border-gray-100 flex flex-col items-center justify-center py-20">
          <div class="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <lucide-icon [img]="CalendarCheckIcon" [size]="24" class="text-gray-300"></lucide-icon>
          </div>
          <p class="text-base font-semibold text-gray-400">Aucune réservation</p>
        </div>
      }
    </div>

    <!-- Cancel reason modal -->
    @if (showCancelModal()) {
      <div class="fixed inset-0 z-[70] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50 modal-backdrop" (click)="showCancelModal.set(false)"></div>
        <div class="relative bg-white rounded-3xl shadow-2xl w-full max-w-md modal-panel">
          <!-- Header -->
          <div class="flex items-center justify-between px-7 py-5 border-b border-gray-100">
            <h2 class="text-lg font-bold text-gray-900">Refuser la réservation</h2>
            <button (click)="showCancelModal.set(false)" class="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all">
              <lucide-icon [img]="XIcon" [size]="17"></lucide-icon>
            </button>
          </div>
          <!-- Body -->
          <div class="px-7 py-6">
            <label class="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Raison du refus *</label>
            <textarea [(ngModel)]="cancelReason" rows="4"
                      class="kf-input resize-none"
                      placeholder="Expliquez la raison du refus au client..."></textarea>
          </div>
          <!-- Footer -->
          <div class="flex justify-end gap-3 px-7 py-5 border-t border-gray-100">
            <button (click)="showCancelModal.set(false)" class="btn-ghost">Annuler</button>
            <button (click)="confirmCancel()" [disabled]="!cancelReason.trim()"
                    class="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-rose-600 rounded-full hover:bg-rose-700 disabled:opacity-40 transition-colors">
              Confirmer le refus
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class ReservationListComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);

  CalendarCheckIcon = CalendarCheck; CheckIcon = Check; XIcon = X;
  ArrowRightCircleIcon = ArrowRightCircle; FileTextIcon = FileText;

  reservations = signal<Reservation[]>([]);
  pendingCount = signal(0);
  activeFilter = signal<string | null>(null);

  showCancelModal = signal(false);
  cancelReason = '';
  private cancelTarget: Reservation | null = null;

  statusFilters = [
    { value: null, label: 'Toutes' },
    { value: 'PENDING', label: 'En attente' },
    { value: 'CONFIRMED', label: 'Confirmees' },
    { value: 'CANCELLED', label: 'Annulees' },
    { value: 'CONVERTED', label: 'Converties' }
  ];

  ngOnInit(): void {
    this.loadReservations();
    this.loadPendingCount();
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'En attente', CONFIRMED: 'Confirmee', CANCELLED: 'Annulee', CONVERTED: 'Convertie'
    };
    return map[status] || status;
  }

  filterByStatus(status: string | null): void {
    this.activeFilter.set(status);
    this.loadReservations();
  }

  confirmReservation(r: Reservation): void {
    this.api.patch<any>(`/reservations/${r.id}/confirm`).subscribe({
      next: () => { this.loadReservations(); this.loadPendingCount(); },
      error: () => {}
    });
  }

  cancelReservation(r: Reservation): void {
    this.cancelTarget = r;
    this.cancelReason = '';
    this.showCancelModal.set(true);
  }

  confirmCancel(): void {
    if (!this.cancelTarget || !this.cancelReason.trim()) return;
    this.api.patch<any>(`/reservations/${this.cancelTarget.id}/cancel?reason=${encodeURIComponent(this.cancelReason.trim())}`).subscribe({
      next: () => {
        this.showCancelModal.set(false);
        this.cancelTarget = null;
        this.loadReservations();
        this.loadPendingCount();
      },
      error: () => {}
    });
  }

  convertToRental(r: Reservation): void {
    this.api.post<any>(`/reservations/${r.id}/convert`, {}).subscribe({
      next: () => {
        this.loadReservations();
        this.loadPendingCount();
        this.router.navigate(['/backoffice/rentals']);
      },
      error: () => {}
    });
  }

  private loadReservations(): void {
    const params: any = {};
    if (this.activeFilter()) params.status = this.activeFilter();
    this.api.getPage<Reservation>('/reservations', 0, 50, params).subscribe({
      next: res => this.reservations.set(res.content),
      error: () => {}
    });
  }

  private loadPendingCount(): void {
    this.api.getPage<Reservation>('/reservations', 0, 1, { status: 'PENDING' }).subscribe({
      next: res => this.pendingCount.set(res.totalElements),
      error: () => {}
    });
  }
}
