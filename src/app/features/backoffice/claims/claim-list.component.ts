import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { CLAIM_STATUS } from '../../../shared/enums';
import { LucideAngularModule, Plus, AlertTriangle, X } from 'lucide-angular';

interface ClientOption { id: string; firstName: string; lastName: string }
interface RentalOption { id: string; vehicleLicensePlate: string; clientFullName: string }
interface Claim {
  id: string; subject: string; description: string; status: string;
  priority: string; clientFullName: string; createdAt: string;
}

@Component({
  selector: 'app-claim-list',
  standalone: true,
  imports: [StatusBadgeComponent, DatePipe, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="animate-fade-in-up">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Reclamations</h1>
          <p class="text-sm text-slate-400 mt-1">Suivi des reclamations clients</p>
        </div>
        <button (click)="openAdd()" class="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl text-sm font-semibold btn-press shadow-lg shadow-blue-500/25">
          <lucide-icon [img]="PlusIcon" [size]="18"></lucide-icon>Nouvelle
        </button>
      </div>
      @if (claims().length) {
        <div class="space-y-3">
          @for (c of claims(); track c.id) {
            <div class="bg-white rounded-2xl border border-slate-100 p-5 hover-lift cursor-pointer">
              <div class="flex items-start justify-between">
                <div class="flex gap-4">
                  <div class="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                    <lucide-icon [img]="AlertTriangleIcon" [size]="18" class="text-amber-500"></lucide-icon>
                  </div>
                  <div>
                    <h3 class="font-semibold text-slate-800">{{ c.subject }}</h3>
                    <p class="text-xs text-slate-400 mt-1">{{ c.clientFullName }} — {{ c.createdAt | date:'dd/MM/yyyy' }}</p>
                    @if (c.description) { <p class="text-sm text-slate-500 mt-2 line-clamp-2">{{ c.description }}</p> }
                  </div>
                </div>
                <div class="flex gap-2 shrink-0">
                  <app-status-badge [status]="c.priority" />
                  <app-status-badge [status]="c.status" [label]="claimStatusLabel(c.status)" />
                </div>
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-20">
          <div class="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
            <lucide-icon [img]="AlertTriangleIcon" [size]="28" class="text-slate-300"></lucide-icon>
          </div>
          <p class="text-lg font-semibold text-slate-400">Aucune reclamation</p>
        </div>
      }
    </div>

    <!-- Modal -->
    @if (showModal()) {
      <div class="fixed inset-0 z-[70] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 modal-backdrop" (click)="closeModal()"></div>
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto modal-panel">
          <div class="flex items-center justify-between p-6 border-b border-slate-100">
            <h2 class="text-lg font-bold text-slate-800">Nouvelle reclamation</h2>
            <button (click)="closeModal()" class="p-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition-all">
              <lucide-icon [img]="XIcon" [size]="18"></lucide-icon>
            </button>
          </div>
          <form [formGroup]="form" (ngSubmit)="save()" class="p-6 space-y-4">
            @if (error()) {
              <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">{{ error() }}</div>
            }
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Sujet *</label>
              <input type="text" formControlName="subject" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
              @if (form.get('subject')?.touched && form.get('subject')?.invalid) {
                <p class="text-xs text-rose-500 mt-1">Sujet obligatoire</p>
              }
            </div>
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
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Location (optionnel)</label>
              <select formControlName="rentalId" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
                <option value="">-- Aucune --</option>
                @for (r of rentalOptions(); track r.id) {
                  <option [value]="r.id">{{ r.clientFullName }} — {{ r.vehicleLicensePlate }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Priorite</label>
              <select formControlName="priority" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
                <option value="LOW">Basse</option>
                <option value="MEDIUM">Moyenne</option>
                <option value="HIGH">Haute</option>
                <option value="URGENT">Urgente</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Description</label>
              <textarea formControlName="description" rows="3" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none resize-none"></textarea>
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
export class ClaimListComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  PlusIcon = Plus; AlertTriangleIcon = AlertTriangle; XIcon = X;
  claims = signal<Claim[]>([]);
  clientOptions = signal<ClientOption[]>([]);
  rentalOptions = signal<RentalOption[]>([]);

  showModal = signal(false);
  saving = signal(false);
  error = signal('');

  form: FormGroup = this.fb.group({
    subject: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    priority: ['MEDIUM', Validators.required],
    clientId: ['', Validators.required],
    rentalId: [''],
  });

  ngOnInit(): void { this.loadClaims(); }

  claimStatusLabel(status: string): string {
    return CLAIM_STATUS[status]?.label || status;
  }

  openAdd(): void {
    this.form.reset({ subject: '', description: '', priority: 'MEDIUM', clientId: '', rentalId: '' });
    this.error.set('');
    this.loadDropdowns();
    this.showModal.set(true);
  }

  closeModal(): void { this.showModal.set(false); }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set('Le sujet et le client sont obligatoires.');
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const body: any = { ...this.form.getRawValue() };
    if (!body.rentalId) body.rentalId = null;

    this.api.post<Claim>('/claims', body).subscribe({
      next: () => { this.saving.set(false); this.closeModal(); this.loadClaims(); },
      error: (err: any) => { this.saving.set(false); this.error.set(err?.error?.message || err?.message || 'Une erreur est survenue.'); }
    });
  }

  private loadClaims(): void {
    this.api.getPage<Claim>('/claims', 0, 50).subscribe(res => this.claims.set(res.content));
  }

  private loadDropdowns(): void {
    this.api.getPage<ClientOption>('/clients', 0, 200).subscribe(res => this.clientOptions.set(res.content));
    this.api.getPage<RentalOption>('/rentals', 0, 200).subscribe(res => this.rentalOptions.set(res.content));
  }
}
