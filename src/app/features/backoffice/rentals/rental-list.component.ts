import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { RENTAL_STATUS } from '../../../shared/enums';
import { LucideAngularModule, Plus, FileText, X } from 'lucide-angular';

interface ClientOption { id: string; firstName: string; lastName: string }
interface VehicleOption { id: string; licensePlate: string; vehicleModel: { name: string; brand: { name: string } } }
interface InsuranceOption { id: string; name: string }
interface Rental {
  id: string; startDate: string; endDate: string; actualReturnDate: string | null;
  totalAmount: number; status: string; vehicleLicensePlate: string; vehicleModelName: string;
  clientFullName: string; insuranceName: string | null;
}

@Component({
  selector: 'app-rental-list',
  standalone: true,
  imports: [StatusBadgeComponent, DecimalPipe, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="animate-fade-in-up">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Locations</h1>
          <p class="text-sm text-slate-400 mt-1">Suivi de vos contrats de location</p>
        </div>
        <button (click)="openAdd()" class="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl text-sm font-semibold btn-press shadow-lg shadow-blue-500/25">
          <lucide-icon [img]="PlusIcon" [size]="18"></lucide-icon>Nouvelle location
        </button>
      </div>
      <div class="flex gap-2 mb-6 flex-wrap">
        @for (s of statuses; track s.value) {
          <button (click)="filterByStatus(s.value)"
                  class="px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 btn-press"
                  [class]="activeStatus() === s.value ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md shadow-blue-500/20' : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300'">
            {{ s.label }}
          </button>
        }
      </div>
      @if (rentals().length) {
        <div class="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <table class="w-full text-sm">
            <thead><tr class="border-b border-slate-100">
              <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Client</th>
              <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Vehicule</th>
              <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Periode</th>
              <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Montant</th>
              <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Statut</th>
            </tr></thead>
            <tbody>
              @for (r of rentals(); track r.id) {
                <tr class="border-b border-slate-50 hover:bg-slate-50/50 transition-colors duration-150">
                  <td class="px-6 py-4 font-semibold text-slate-700">{{ r.clientFullName }}</td>
                  <td class="px-6 py-4 text-slate-500">{{ r.vehicleModelName }} — <span class="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">{{ r.vehicleLicensePlate }}</span></td>
                  <td class="px-6 py-4 text-slate-500 text-xs">{{ r.startDate }} → {{ r.actualReturnDate || r.endDate }}</td>
                  <td class="px-6 py-4 font-semibold text-slate-700">{{ r.totalAmount | number:'1.2-2' }} MAD</td>
                  <td class="px-6 py-4"><app-status-badge [status]="r.status" [label]="rentalStatusLabel(r.status)" /></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-20">
          <div class="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
            <lucide-icon [img]="FileTextIcon" [size]="28" class="text-slate-300"></lucide-icon>
          </div>
          <p class="text-lg font-semibold text-slate-400">Aucune location</p>
        </div>
      }
    </div>

    <!-- Modal -->
    @if (showModal()) {
      <div class="fixed inset-0 z-[70] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 modal-backdrop" (click)="closeModal()"></div>
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto modal-panel">
          <div class="flex items-center justify-between p-6 border-b border-slate-100">
            <h2 class="text-lg font-bold text-slate-800">Nouvelle location</h2>
            <button (click)="closeModal()" class="p-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition-all">
              <lucide-icon [img]="XIcon" [size]="18"></lucide-icon>
            </button>
          </div>
          <form [formGroup]="form" (ngSubmit)="save()" class="p-6 space-y-4">
            @if (error()) {
              <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">{{ error() }}</div>
            }
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Client *</label>
              <select formControlName="clientId" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
                <option value="">-- Selectionner --</option>
                @for (c of clientOptions(); track c.id) {
                  <option [value]="c.id">{{ c.firstName }} {{ c.lastName }}</option>
                }
              </select>
              @if (form.get('clientId')?.touched && form.get('clientId')?.invalid) {
                <p class="text-xs text-rose-500 mt-1">Client obligatoire</p>
              }
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Vehicule *</label>
              <select formControlName="vehicleId" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
                <option value="">-- Selectionner --</option>
                @for (v of vehicleOptions(); track v.id) {
                  <option [value]="v.id">{{ v.vehicleModel.brand.name }} {{ v.vehicleModel.name }} — {{ v.licensePlate }}</option>
                }
              </select>
              @if (form.get('vehicleId')?.touched && form.get('vehicleId')?.invalid) {
                <p class="text-xs text-rose-500 mt-1">Vehicule obligatoire</p>
              }
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Date debut *</label>
                <input type="date" formControlName="startDate" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
                @if (form.get('startDate')?.touched && form.get('startDate')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Date debut obligatoire</p>
                }
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Date fin *</label>
                <input type="date" formControlName="endDate" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
                @if (form.get('endDate')?.touched && form.get('endDate')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Date fin obligatoire</p>
                }
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Caution (MAD)</label>
                <input type="number" formControlName="deposit" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Assurance</label>
                <select formControlName="insuranceId" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
                  <option value="">-- Aucune --</option>
                  @for (i of insuranceOptions(); track i.id) {
                    <option [value]="i.id">{{ i.name }}</option>
                  }
                </select>
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Notes</label>
              <textarea formControlName="notes" rows="2" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none resize-none"></textarea>
            </div>
          </form>
          <div class="flex justify-end gap-3 p-6 border-t border-slate-100">
            <button (click)="closeModal()" class="px-5 py-2.5 text-sm font-semibold text-slate-500 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">Annuler</button>
            <button (click)="save()" [disabled]="saving() || form.invalid" class="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25 btn-press disabled:opacity-50">
              {{ saving() ? 'Enregistrement...' : 'Creer' }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class RentalListComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  PlusIcon = Plus; FileTextIcon = FileText; XIcon = X;
  rentals = signal<Rental[]>([]); activeStatus = signal<string | null>(null);
  clientOptions = signal<ClientOption[]>([]);
  vehicleOptions = signal<VehicleOption[]>([]);
  insuranceOptions = signal<InsuranceOption[]>([]);
  statuses = [
    { value: null, label: 'Toutes' },
    { value: 'ACTIVE', label: RENTAL_STATUS['ACTIVE']?.label || 'Actives' },
    { value: 'RESERVED', label: RENTAL_STATUS['RESERVED']?.label || 'Reservees' },
    { value: 'RETURNED', label: RENTAL_STATUS['RETURNED']?.label || 'Retournees' },
    { value: 'OVERDUE', label: RENTAL_STATUS['OVERDUE']?.label || 'En retard' },
    { value: 'CANCELLED', label: RENTAL_STATUS['CANCELLED']?.label || 'Annulees' },
  ];

  showModal = signal(false);
  saving = signal(false);
  error = signal('');

  form: FormGroup = this.fb.group({
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    deposit: [0, [Validators.min(0)]],
    notes: [''],
    vehicleId: ['', Validators.required],
    clientId: ['', Validators.required],
    insuranceId: [''],
  });

  ngOnInit(): void { this.loadRentals(); }

  rentalStatusLabel(status: string): string {
    return RENTAL_STATUS[status]?.label || status;
  }

  filterByStatus(status: string | null): void { this.activeStatus.set(status); this.loadRentals(); }

  openAdd(): void {
    this.form.reset({ startDate: '', endDate: '', deposit: 0, notes: '', vehicleId: '', clientId: '', insuranceId: '' });
    this.error.set('');
    this.loadDropdowns();
    this.showModal.set(true);
  }

  closeModal(): void { this.showModal.set(false); }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set('Client, vehicule et dates sont obligatoires.');
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const body: any = { ...this.form.getRawValue() };
    if (!body.insuranceId) body.insuranceId = null;

    this.api.post<Rental>('/rentals', body).subscribe({
      next: () => { this.saving.set(false); this.closeModal(); this.loadRentals(); },
      error: (err: any) => { this.saving.set(false); this.error.set(err?.error?.message || err?.message || 'Une erreur est survenue.'); }
    });
  }

  private loadRentals(): void {
    const p: any = {}; if (this.activeStatus()) p.status = this.activeStatus();
    this.api.getPage<Rental>('/rentals', 0, 50, p).subscribe(res => this.rentals.set(res.content));
  }

  private loadDropdowns(): void {
    this.api.getPage<ClientOption>('/clients', 0, 200).subscribe(res => this.clientOptions.set(res.content));
    this.api.getPage<VehicleOption>('/vehicles', 0, 200, { status: 'AVAILABLE' }).subscribe(res => this.vehicleOptions.set(res.content));
    this.api.getPage<InsuranceOption>('/insurances', 0, 50).subscribe(res => this.insuranceOptions.set(res.content));
  }
}
