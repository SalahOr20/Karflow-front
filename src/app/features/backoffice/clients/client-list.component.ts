import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { LucideAngularModule, Plus, Users, Search, X, Pencil, Trash2 } from 'lucide-angular';

interface Client {
  id: string; firstName: string; lastName: string; email: string; phone: string;
  cin: string; address: string; licenseNumber: string; licenseExpiry: string;
  dateOfBirth: string; licenseValid: boolean; createdAt: string;
}

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [ReactiveFormsModule, StatusBadgeComponent, LucideAngularModule],
  template: `
    <div class="animate-fade-in-up">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Clients</h1>
          <p class="text-sm text-slate-400 mt-1">Gestion de vos clients</p>
        </div>
        <button (click)="openAdd()" class="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl text-sm font-semibold btn-press shadow-lg shadow-blue-500/25">
          <lucide-icon [img]="PlusIcon" [size]="18"></lucide-icon>
          Ajouter
        </button>
      </div>

      <!-- Search -->
      <div class="mb-6">
        <div class="relative max-w-md">
          <lucide-icon [img]="SearchIcon" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></lucide-icon>
          <input type="text" [formControl]="searchControl"
                 placeholder="Rechercher par nom, CIN, email, telephone..."
                 class="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200" />
        </div>
      </div>

      @if (clients().length) {
        <div class="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-slate-100">
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Client</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">CIN</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Email</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Telephone</th>
                <th class="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">Permis</th>
                <th class="px-6 py-4 w-24"></th>
              </tr>
            </thead>
            <tbody>
              @for (c of clients(); track c.id) {
                <tr class="border-b border-slate-50 hover:bg-slate-50/50 transition-colors duration-150">
                  <td class="px-6 py-4">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-xs font-bold text-slate-600">
                        {{ (c.firstName[0] + c.lastName[0]).toUpperCase() }}
                      </div>
                      <span class="font-semibold text-slate-700">{{ c.firstName }} {{ c.lastName }}</span>
                    </div>
                  </td>
                  <td class="px-6 py-4 text-slate-500 font-mono text-xs">{{ c.cin }}</td>
                  <td class="px-6 py-4 text-slate-500">{{ c.email }}</td>
                  <td class="px-6 py-4 text-slate-500">{{ c.phone }}</td>
                  <td class="px-6 py-4">
                    <app-status-badge [status]="c.licenseValid ? 'AVAILABLE' : 'OVERDUE'" [label]="c.licenseValid ? 'Valide' : 'Expire'" />
                  </td>
                  <td class="px-6 py-4">
                    <div class="flex items-center gap-1">
                      <button (click)="openEdit(c)" class="p-1.5 rounded-lg text-slate-300 hover:text-blue-500 hover:bg-blue-50 transition-all duration-150">
                        <lucide-icon [img]="PencilIcon" [size]="15"></lucide-icon>
                      </button>
                      <button (click)="deleteClient(c)" class="p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all duration-150">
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
            <lucide-icon [img]="UsersIcon" [size]="28" class="text-slate-300"></lucide-icon>
          </div>
          <p class="text-lg font-semibold text-slate-400">Aucun client</p>
          <p class="text-sm text-slate-300 mt-1">Ajoutez votre premier client</p>
        </div>
      }
    </div>

    <!-- Modal -->
    @if (showModal()) {
      <div class="fixed inset-0 z-[70] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 modal-backdrop" (click)="closeModal()"></div>
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto modal-panel">
          <div class="flex items-center justify-between p-6 border-b border-slate-100">
            <h2 class="text-lg font-bold text-slate-800">{{ editingId ? 'Modifier le client' : 'Nouveau client' }}</h2>
            <button (click)="closeModal()" class="p-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition-all">
              <lucide-icon [img]="XIcon" [size]="18"></lucide-icon>
            </button>
          </div>
          <form [formGroup]="form" (ngSubmit)="save()" class="p-6 space-y-4">
            @if (error()) {
              <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">{{ error() }}</div>
            }
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Prenom *</label>
                <input type="text" formControlName="firstName" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
                @if (form.get('firstName')?.touched && form.get('firstName')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Prenom obligatoire</p>
                }
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Nom *</label>
                <input type="text" formControlName="lastName" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
                @if (form.get('lastName')?.touched && form.get('lastName')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Nom obligatoire</p>
                }
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Email</label>
              <input type="email" formControlName="email" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
              @if (form.get('email')?.touched && form.get('email')?.hasError('email')) {
                <p class="text-xs text-rose-500 mt-1">Email invalide</p>
              }
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Telephone</label>
                <input type="text" formControlName="phone" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">CIN</label>
                <input type="text" formControlName="cin" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Adresse</label>
              <input type="text" formControlName="address" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">N Permis</label>
                <input type="text" formControlName="licenseNumber" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5">Expiration permis</label>
                <input type="date" formControlName="licenseExpiry" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5">Date de naissance</label>
              <input type="date" formControlName="dateOfBirth" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none" />
            </div>
          </form>
          <div class="flex justify-end gap-3 p-6 border-t border-slate-100">
            <button (click)="closeModal()" class="px-5 py-2.5 text-sm font-semibold text-slate-500 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">Annuler</button>
            <button (click)="save()" [disabled]="saving() || form.invalid" class="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25 btn-press disabled:opacity-50">
              {{ saving() ? 'Enregistrement...' : (editingId ? 'Modifier' : 'Creer') }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class ClientListComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  PlusIcon = Plus; UsersIcon = Users; SearchIcon = Search; XIcon = X; PencilIcon = Pencil; TrashIcon = Trash2;
  clients = signal<Client[]>([]);
  private searchTimeout: any;

  searchControl = this.fb.control('');

  showModal = signal(false);
  saving = signal(false);
  error = signal('');
  editingId: string | null = null;

  form: FormGroup = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.email]],
    phone: [''],
    cin: [''],
    address: [''],
    licenseNumber: [''],
    licenseExpiry: [''],
    dateOfBirth: [''],
  });

  ngOnInit(): void {
    this.loadClients();
    this.searchControl.valueChanges.subscribe(() => this.onSearch());
  }

  loadClients(): void {
    this.api.getPage<Client>('/clients', 0, 50).subscribe(res => this.clients.set(res.content));
  }

  onSearch(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      const q = this.searchControl.value?.trim();
      if (q) {
        this.api.getPage<Client>('/clients/search', 0, 50, { q }).subscribe(res => this.clients.set(res.content));
      } else {
        this.loadClients();
      }
    }, 300);
  }

  openAdd(): void {
    this.editingId = null;
    this.form.reset({ firstName: '', lastName: '', email: '', phone: '', cin: '', address: '', licenseNumber: '', licenseExpiry: '', dateOfBirth: '' });
    this.error.set('');
    this.showModal.set(true);
  }

  openEdit(c: Client): void {
    this.editingId = c.id;
    this.form.patchValue({
      firstName: c.firstName, lastName: c.lastName, email: c.email, phone: c.phone,
      cin: c.cin, address: (c as any).address || '', licenseNumber: c.licenseNumber,
      licenseExpiry: (c as any).licenseExpiry || '', dateOfBirth: (c as any).dateOfBirth || ''
    });
    this.error.set('');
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
    const body: any = { ...this.form.getRawValue() };
    if (!body.licenseExpiry) body.licenseExpiry = null;
    if (!body.dateOfBirth) body.dateOfBirth = null;

    const req$ = this.editingId
      ? this.api.put<Client>(`/clients/${this.editingId}`, body)
      : this.api.post<Client>('/clients', body);

    req$.subscribe({
      next: () => { this.saving.set(false); this.closeModal(); this.loadClients(); },
      error: (err: any) => { this.saving.set(false); this.error.set(err?.error?.message || err?.message || 'Une erreur est survenue.'); }
    });
  }

  deleteClient(c: Client): void {
    if (!confirm(`Supprimer ${c.firstName} ${c.lastName} ?`)) return;
    this.api.delete(`/clients/${c.id}`).subscribe(() => this.loadClients());
  }
}
