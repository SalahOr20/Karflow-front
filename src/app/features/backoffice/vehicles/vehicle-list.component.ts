import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { LucideAngularModule, Plus, Car, Pencil, Trash2, X } from 'lucide-angular';

interface VehicleModel { id: string; name: string; brand: { id: string; name: string } }
interface Category { id: string; name: string }
interface Vehicle {
  id: string; licensePlate: string; color: string; mileage: number; dailyRate: number; status: string;
  vehicleModel: { name: string; brand: { name: string }; id?: string }; category: { name: string; id?: string }; createdAt: string;
}
interface VehicleForm {
  licensePlate: string; color: string; mileage: number; dailyRate: number;
  vehicleModelId: string; categoryId: string;
}

@Component({
  selector: 'app-vehicle-list',
  standalone: true,
  imports: [StatusBadgeComponent, DecimalPipe, FormsModule, LucideAngularModule],
  template: `
    <div class="animate-fade-in-up">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Véhicules</h1>
          <p class="text-sm text-slate-400 mt-1">{{ totalElements() }} véhicule(s) dans votre flotte</p>
        </div>
        <button (click)="openAdd()" class="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl text-sm font-semibold btn-press shadow-lg shadow-blue-500/25">
          <lucide-icon [img]="PlusIcon" [size]="18"></lucide-icon>
          Ajouter
        </button>
      </div>

      @if (vehicles().length) {
        <div class="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-100">
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Immatriculation</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Marque / Modèle</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Catégorie</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Tarif/jour</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Km</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Statut</th>
                <th class="px-6 py-4 w-24"></th>
              </tr>
            </thead>
            <tbody>
              @for (v of vehicles(); track v.id) {
                <tr class="border-b border-slate-50 hover:bg-slate-50/50 transition-colors duration-150">
                  <td class="px-6 py-4">
                    <span class="font-semibold text-slate-800 bg-slate-100 px-2 py-1 rounded-md text-xs font-mono">{{ v.licensePlate }}</span>
                  </td>
                  <td class="px-6 py-4 font-medium text-slate-700">{{ v.vehicleModel.brand.name }} {{ v.vehicleModel.name }}</td>
                  <td class="px-6 py-4 text-slate-500">{{ v.category.name }}</td>
                  <td class="px-6 py-4 font-semibold text-slate-700">{{ v.dailyRate }} MAD</td>
                  <td class="px-6 py-4 text-slate-500">{{ v.mileage | number:'1.0-0' }} km</td>
                  <td class="px-6 py-4"><app-status-badge [status]="v.status" /></td>
                  <td class="px-6 py-4">
                    <div class="flex items-center gap-1">
                      <button (click)="openEdit(v)" class="p-1.5 rounded-lg text-slate-300 hover:text-blue-500 hover:bg-blue-50 transition-all duration-150">
                        <lucide-icon [img]="PencilIcon" [size]="15"></lucide-icon>
                      </button>
                      <button (click)="deleteVehicle(v)" class="p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all duration-150">
                        <lucide-icon [img]="TrashIcon" [size]="15"></lucide-icon>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-20">
          <div class="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
            <lucide-icon [img]="CarIcon" [size]="28" class="text-slate-300"></lucide-icon>
          </div>
          <p class="text-lg font-semibold text-slate-400">Aucun véhicule</p>
          <p class="text-sm text-slate-300 mt-1">Ajoutez votre premier véhicule à la flotte</p>
        </div>
      }
    </div>

    <!-- Modal -->
    @if (showModal()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 modal-backdrop" (click)="closeModal()"></div>
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto modal-panel">
          <div class="flex items-center justify-between p-6 border-b border-slate-100">
            <h2 class="text-lg font-bold text-slate-800">{{ editingId ? 'Modifier le véhicule' : 'Nouveau véhicule' }}</h2>
            <button (click)="closeModal()" class="p-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition-all">
              <lucide-icon [img]="XIcon" [size]="18"></lucide-icon>
            </button>
          </div>
          <div class="p-6 space-y-4">
            @if (error()) {
              <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">{{ error() }}</div>
            }
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Immatriculation *</label>
              <input type="text" [(ngModel)]="form.licensePlate" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Modèle *</label>
                <select [(ngModel)]="form.vehicleModelId" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
                  <option value="">-- Sélectionner --</option>
                  @for (m of models(); track m.id) {
                    <option [value]="m.id">{{ m.brand.name }} {{ m.name }}</option>
                  }
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Catégorie *</label>
                <select [(ngModel)]="form.categoryId" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
                  <option value="">-- Sélectionner --</option>
                  @for (c of categories(); track c.id) {
                    <option [value]="c.id">{{ c.name }}</option>
                  }
                </select>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Couleur</label>
                <input type="text" [(ngModel)]="form.color" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Kilométrage</label>
                <input type="number" [(ngModel)]="form.mileage" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Tarif journalier (MAD) *</label>
              <input type="number" [(ngModel)]="form.dailyRate" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
            </div>
          </div>
          <div class="flex justify-end gap-3 p-6 border-t border-slate-100">
            <button (click)="closeModal()" class="px-5 py-2.5 text-sm font-semibold text-slate-500 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">Annuler</button>
            <button (click)="save()" [disabled]="saving()" class="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25 btn-press disabled:opacity-50">
              {{ saving() ? 'Enregistrement...' : (editingId ? 'Modifier' : 'Créer') }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class VehicleListComponent implements OnInit {
  private api = inject(ApiService);
  PlusIcon = Plus; CarIcon = Car; PencilIcon = Pencil; TrashIcon = Trash2; XIcon = X;
  vehicles = signal<Vehicle[]>([]);
  models = signal<VehicleModel[]>([]);
  categories = signal<Category[]>([]);
  currentPage = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);

  showModal = signal(false);
  saving = signal(false);
  error = signal('');
  editingId: string | null = null;
  form: VehicleForm = this.emptyForm();

  ngOnInit(): void { this.loadPage(0); }

  loadPage(page: number): void {
    if (page < 0) return;
    this.api.getPage<Vehicle>('/vehicles', page, 20).subscribe(res => {
      this.vehicles.set(res.content); this.currentPage.set(res.page);
      this.totalPages.set(res.totalPages); this.totalElements.set(res.totalElements);
    });
  }

  openAdd(): void {
    this.editingId = null;
    this.form = this.emptyForm();
    this.error.set('');
    this.loadDropdowns();
    this.showModal.set(true);
  }

  openEdit(v: Vehicle): void {
    this.editingId = v.id;
    this.form = {
      licensePlate: v.licensePlate, color: v.color, mileage: v.mileage, dailyRate: v.dailyRate,
      vehicleModelId: (v.vehicleModel as any).id || '', categoryId: (v.category as any).id || ''
    };
    this.error.set('');
    this.loadDropdowns();
    this.showModal.set(true);
  }

  closeModal(): void { this.showModal.set(false); }

  save(): void {
    if (!this.form.licensePlate.trim() || !this.form.vehicleModelId || !this.form.categoryId) {
      this.error.set('Immatriculation, modèle et catégorie sont obligatoires.');
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const req$ = this.editingId
      ? this.api.put<Vehicle>(`/vehicles/${this.editingId}`, this.form)
      : this.api.post<Vehicle>('/vehicles', this.form);

    req$.subscribe({
      next: () => { this.saving.set(false); this.closeModal(); this.loadPage(this.currentPage()); },
      error: (err: any) => { this.saving.set(false); this.error.set(err?.error?.message || err?.message || 'Une erreur est survenue.'); }
    });
  }

  deleteVehicle(v: Vehicle): void {
    if (!confirm(`Supprimer le véhicule ${v.licensePlate} ?`)) return;
    this.api.delete(`/vehicles/${v.id}`).subscribe(() => this.loadPage(this.currentPage()));
  }

  private loadDropdowns(): void {
    this.api.getPage<VehicleModel>('/models', 0, 100).subscribe(res => this.models.set(res.content));
    this.api.getPage<Category>('/categories', 0, 100).subscribe(res => this.categories.set(res.content));
  }

  private emptyForm(): VehicleForm {
    return { licensePlate: '', color: '', mileage: 0, dailyRate: 0, vehicleModelId: '', categoryId: '' };
  }
}
