import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ApiService } from '../../../core/services/api.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { VEHICLE_STATUS } from '../../../shared/enums';
import { LucideAngularModule, Plus, Car, Pencil, Trash2, X, Upload, Image } from 'lucide-angular';
import { environment } from '../../../../environments/environment';

interface VehicleModel { id: string; name: string; brand: { id: string; name: string } }
interface Category { id: string; name: string }
interface Vehicle {
  id: string; licensePlate: string; color: string; mileage: number; dailyRate: number; status: string;
  vehicleModel: { name: string; brand: { name: string }; id?: string }; category: { name: string; id?: string }; createdAt: string;
}

@Component({
  selector: 'app-vehicle-list',
  standalone: true,
  imports: [StatusBadgeComponent, DecimalPipe, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="animate-fade-in-up">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Vehicules</h1>
          <p class="text-sm text-slate-400 mt-1">{{ totalElements() }} vehicule(s) dans votre flotte</p>
        </div>
        <button (click)="openAdd()" class="btn-dark">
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
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Marque / Modele</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Categorie</th>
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
                  <td class="px-6 py-4"><app-status-badge [status]="v.status" [label]="vehicleStatusLabel(v.status)" /></td>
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
          <p class="text-lg font-semibold text-slate-400">Aucun vehicule</p>
          <p class="text-sm text-slate-300 mt-1">Ajoutez votre premier vehicule a la flotte</p>
        </div>
      }
    </div>

    <!-- Modal -->
    @if (showModal()) {
      <div class="fixed inset-0 z-[70] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 modal-backdrop" (click)="closeModal()"></div>
        <div class="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto modal-panel">
          <div class="flex items-center justify-between px-7 py-5 border-b border-gray-100">
            <h2 class="text-lg font-bold text-gray-900">{{ editingId ? 'Modifier le véhicule' : 'Nouveau véhicule' }}</h2>
            <button (click)="closeModal()" class="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all">
              <lucide-icon [img]="XIcon" [size]="17"></lucide-icon>
            </button>
          </div>
          <form [formGroup]="form" (ngSubmit)="save()" class="px-7 py-6 space-y-4">
            @if (error()) {
              <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">{{ error() }}</div>
            }
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Immatriculation *</label>
              <input type="text" formControlName="licensePlate" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
              @if (form.get('licensePlate')?.touched && form.get('licensePlate')?.invalid) {
                <p class="text-xs text-rose-500 mt-1">Immatriculation obligatoire</p>
              }
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Modele *</label>
                <select formControlName="vehicleModelId" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
                  <option value="">-- Selectionner --</option>
                  @for (m of models(); track m.id) {
                    <option [value]="m.id">{{ m.brand.name }} {{ m.name }}</option>
                  }
                </select>
                @if (form.get('vehicleModelId')?.touched && form.get('vehicleModelId')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Modele obligatoire</p>
                }
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Categorie *</label>
                <select formControlName="categoryId" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none">
                  <option value="">-- Selectionner --</option>
                  @for (c of categories(); track c.id) {
                    <option [value]="c.id">{{ c.name }}</option>
                  }
                </select>
                @if (form.get('categoryId')?.touched && form.get('categoryId')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Categorie obligatoire</p>
                }
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Couleur</label>
                <input type="text" formControlName="color" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Kilometrage</label>
                <input type="number" formControlName="mileage" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Tarif journalier (MAD) *</label>
              <input type="number" formControlName="dailyRate" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
              @if (form.get('dailyRate')?.touched && form.get('dailyRate')?.invalid) {
                <p class="text-xs text-rose-500 mt-1">Tarif obligatoire et doit etre positif</p>
              }
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Photo</label>
              <div class="flex items-center gap-3">
                @if (form.get('photoUrl')?.value) {
                  <img [src]="form.get('photoUrl')?.value" alt="photo" class="w-16 h-12 object-cover rounded-lg border border-slate-200" />
                } @else {
                  <div class="w-16 h-12 rounded-lg bg-slate-100 flex items-center justify-center">
                    <lucide-icon [img]="ImageIcon" [size]="20" class="text-slate-300"></lucide-icon>
                  </div>
                }
                <label class="cursor-pointer flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold rounded-lg transition-colors">
                  <lucide-icon [img]="UploadIcon" [size]="14"></lucide-icon>
                  {{ uploadingPhoto() ? 'Upload...' : 'Choisir une image' }}
                  <input type="file" accept="image/*" class="hidden" (change)="onPhotoSelected($event)" [disabled]="uploadingPhoto()" />
                </label>
              </div>
            </div>
          </form>
          <div class="flex justify-end gap-3 px-7 py-5 border-t border-gray-100">
            <button (click)="closeModal()" class="btn-ghost">Annuler</button>
            <button (click)="save()" [disabled]="saving() || form.invalid" class="btn-dark disabled:opacity-40">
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
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  PlusIcon = Plus; CarIcon = Car; PencilIcon = Pencil; TrashIcon = Trash2; XIcon = X;
  UploadIcon = Upload; ImageIcon = Image;
  uploadingPhoto = signal(false);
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

  form: FormGroup = this.fb.group({
    licensePlate: ['', [Validators.required, Validators.minLength(2)]],
    color: [''],
    mileage: [0, [Validators.min(0)]],
    dailyRate: [0, [Validators.required, Validators.min(0)]],
    vehicleModelId: ['', Validators.required],
    categoryId: ['', Validators.required],
    photoUrl: [''],
  });

  ngOnInit(): void { this.loadPage(0); }

  vehicleStatusLabel(status: string): string {
    return VEHICLE_STATUS[status]?.label || status;
  }

  loadPage(page: number): void {
    if (page < 0) return;
    this.api.getPage<Vehicle>('/vehicles', page, 20).subscribe(res => {
      this.vehicles.set(res.content); this.currentPage.set(res.page);
      this.totalPages.set(res.totalPages); this.totalElements.set(res.totalElements);
    });
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    const file = input.files[0];
    const formData = new FormData();
    formData.append('file', file);
    this.uploadingPhoto.set(true);
    this.http.post<{ data: { url: string } }>(`${environment.apiUrl}/files/upload`, formData, { withCredentials: true })
      .subscribe({
        next: res => { this.uploadingPhoto.set(false); this.form.patchValue({ photoUrl: res.data.url }); },
        error: () => { this.uploadingPhoto.set(false); this.error.set('Erreur lors de l\'upload de la photo.'); }
      });
  }

  openAdd(): void {
    this.editingId = null;
    this.form.reset({ licensePlate: '', color: '', mileage: 0, dailyRate: 0, vehicleModelId: '', categoryId: '', photoUrl: '' });
    this.error.set('');
    this.loadDropdowns();
    this.showModal.set(true);
  }

  openEdit(v: Vehicle): void {
    this.editingId = v.id;
    this.form.patchValue({
      licensePlate: v.licensePlate, color: v.color, mileage: v.mileage, dailyRate: v.dailyRate,
      vehicleModelId: (v.vehicleModel as any).id || '', categoryId: (v.category as any).id || '',
      photoUrl: (v as any).photoUrl || ''
    });
    this.error.set('');
    this.loadDropdowns();
    this.showModal.set(true);
  }

  closeModal(): void { this.showModal.set(false); }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set('Veuillez corriger les erreurs du formulaire.');
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const body = this.form.getRawValue();
    const req$ = this.editingId
      ? this.api.put<Vehicle>(`/vehicles/${this.editingId}`, body)
      : this.api.post<Vehicle>('/vehicles', body);

    req$.subscribe({
      next: () => { this.saving.set(false); this.closeModal(); this.loadPage(this.currentPage()); },
      error: (err: any) => { this.saving.set(false); this.error.set(err?.error?.message || err?.message || 'Une erreur est survenue.'); }
    });
  }

  deleteVehicle(v: Vehicle): void {
    if (!confirm(`Supprimer le vehicule ${v.licensePlate} ?`)) return;
    this.api.delete(`/vehicles/${v.id}`).subscribe(() => this.loadPage(this.currentPage()));
  }

  private loadDropdowns(): void {
    this.api.getPage<VehicleModel>('/models', 0, 100).subscribe(res => this.models.set(res.content));
    this.api.getPage<Category>('/categories', 0, 100).subscribe(res => this.categories.set(res.content));
  }
}
