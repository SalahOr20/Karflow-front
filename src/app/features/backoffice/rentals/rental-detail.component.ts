import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DecimalPipe, DatePipe } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { LucideAngularModule, ArrowLeft, CheckCircle, Circle, Car, User, CalendarDays, FileText, CreditCard, ClipboardCheck, Key, Undo2, Receipt, DollarSign, X, Loader2, Download, Camera } from 'lucide-angular';

interface RentalDetail {
  id: string;
  startDate: string;
  endDate: string;
  actualReturnDate: string | null;
  totalAmount: number;
  deposit: number;
  status: string;
  notes: string;
  vehicleId: string;
  vehicleLicensePlate: string;
  vehicleModelName: string;
  clientId: string;
  clientFullName: string;
  clientEmail: string;
  clientPhone: string;
  insuranceName: string | null;
  hasDepartureInspection: boolean;
  hasReturnInspection: boolean;
  invoiceId: string | null;
  invoiceStatus: string | null;
  paidAmount: number;
  createdAt: string;
}

interface Stage {
  label: string;
  icon: any;
  done: boolean;
  active: boolean;
  actionLabel?: string;
  actionFn?: () => void;
  linkLabel?: string;
  linkRoute?: string;
}

@Component({
  selector: 'app-rental-detail',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, DecimalPipe, DatePipe, StatusBadgeComponent, LucideAngularModule],
  template: `
    <div class="animate-fade-in-up">
      <!-- Header -->
      <div class="flex items-center gap-4 mb-8">
        <a routerLink="/backoffice/rentals" class="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all">
          <lucide-icon [img]="ArrowLeftIcon" [size]="20"></lucide-icon>
        </a>
        <div class="flex-1">
          <h1 class="text-2xl font-bold text-slate-800">Detail de la location</h1>
          <p class="text-sm text-slate-400 mt-1">{{ rental()?.vehicleModelName }} — {{ rental()?.vehicleLicensePlate }}</p>
        </div>
        @if (rental()) {
          <app-status-badge [status]="rental()!.status" />
        }
      </div>

      @if (rental()) {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Left column (2/3) -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Timeline / Stages -->
            <div class="bg-white rounded-2xl border border-slate-100 p-6">
              <h2 class="text-lg font-bold text-slate-800 mb-6">Etapes de la location</h2>
              <div class="space-y-0">
                @for (stage of stages(); track stage.label; let i = $index; let last = $last) {
                  <div class="flex gap-4">
                    <!-- Vertical line + circle -->
                    <div class="flex flex-col items-center">
                      <div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all"
                           [class]="stage.done ? 'bg-emerald-500 text-white' : stage.active ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-100 text-slate-400'">
                        @if (stage.done) {
                          <lucide-icon [img]="CheckCircleIcon" [size]="16"></lucide-icon>
                        } @else {
                          <lucide-icon [img]="stage.icon" [size]="16"></lucide-icon>
                        }
                      </div>
                      @if (!last) {
                        <div class="w-0.5 flex-1 min-h-[2rem]" [class]="stage.done ? 'bg-emerald-300' : 'bg-slate-200'"></div>
                      }
                    </div>
                    <!-- Content -->
                    <div class="pb-6 flex-1">
                      <p class="text-sm font-semibold" [class]="stage.done ? 'text-emerald-700' : stage.active ? 'text-blue-700' : 'text-slate-400'">
                        {{ stage.label }}
                      </p>
                      @if (stage.actionLabel && stage.actionFn && stage.active) {
                        <button (click)="stage.actionFn()"
                                class="mt-2 px-4 py-2 text-xs font-semibold text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors shadow-sm">
                          {{ stage.actionLabel }}
                        </button>
                      }
                      @if (stage.linkLabel && stage.linkRoute) {
                        <a [routerLink]="stage.linkRoute" class="mt-2 inline-block px-4 py-2 text-xs font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                          {{ stage.linkLabel }}
                        </a>
                      }
                    </div>
                  </div>
                }
              </div>
            </div>

            <!-- Vehicle info -->
            <div class="bg-white rounded-2xl border border-slate-100 p-6">
              <h3 class="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                <lucide-icon [img]="CarIcon" [size]="18" class="text-blue-500"></lucide-icon> Vehicule
              </h3>
              <div class="grid grid-cols-2 gap-4 text-sm">
                <div><span class="text-slate-400">Modele</span><p class="font-semibold text-slate-700">{{ rental()!.vehicleModelName }}</p></div>
                <div><span class="text-slate-400">Immatriculation</span><p class="font-mono font-semibold text-slate-700">{{ rental()!.vehicleLicensePlate }}</p></div>
              </div>
            </div>

            <!-- Client info -->
            <div class="bg-white rounded-2xl border border-slate-100 p-6">
              <h3 class="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                <lucide-icon [img]="UserIcon" [size]="18" class="text-indigo-500"></lucide-icon> Client
              </h3>
              <div class="grid grid-cols-2 gap-4 text-sm">
                <div><span class="text-slate-400">Nom</span><p class="font-semibold text-slate-700">{{ rental()!.clientFullName }}</p></div>
                <div><span class="text-slate-400">Email</span><p class="font-semibold text-slate-700">{{ rental()!.clientEmail }}</p></div>
                <div><span class="text-slate-400">Telephone</span><p class="font-semibold text-slate-700">{{ rental()!.clientPhone || '--' }}</p></div>
              </div>
            </div>

            <!-- Dates -->
            <div class="bg-white rounded-2xl border border-slate-100 p-6">
              <h3 class="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                <lucide-icon [img]="CalendarDaysIcon" [size]="18" class="text-emerald-500"></lucide-icon> Dates
              </h3>
              <div class="grid grid-cols-3 gap-4 text-sm">
                <div><span class="text-slate-400">Debut</span><p class="font-semibold text-slate-700">{{ rental()!.startDate }}</p></div>
                <div><span class="text-slate-400">Fin prevue</span><p class="font-semibold text-slate-700">{{ rental()!.endDate }}</p></div>
                <div><span class="text-slate-400">Retour reel</span><p class="font-semibold text-slate-700">{{ rental()!.actualReturnDate || '--' }}</p></div>
              </div>
            </div>
          </div>

          <!-- Right column (1/3) - Actions panel -->
          <div class="space-y-6">
            <!-- Actions -->
            <div class="bg-white rounded-2xl border border-slate-100 p-6">
              <h3 class="text-sm font-bold text-slate-800 mb-4">Actions</h3>
              <div class="space-y-3">
                @if (rental()!.status === 'RESERVED') {
                  <button (click)="showDepartureInspection.set(true)"
                          class="w-full flex items-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-md shadow-blue-500/20 btn-press">
                    <lucide-icon [img]="ClipboardCheckIcon" [size]="18"></lucide-icon> Demarrer inspection depart
                  </button>
                }
                @if (rental()!.status === 'ACTIVE') {
                  <button (click)="showReturnInspection.set(true)"
                          class="w-full flex items-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl shadow-md shadow-emerald-500/20 btn-press">
                    <lucide-icon [img]="Undo2Icon" [size]="18"></lucide-icon> Enregistrer retour
                  </button>
                }
                <button (click)="generateInvoice()"
                        class="w-full flex items-center gap-2 px-4 py-3 text-sm font-semibold text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
                        [disabled]="rental()!.status === 'RESERVED' || rental()!.status === 'CANCELLED'">
                  <lucide-icon [img]="ReceiptIcon" [size]="18"></lucide-icon> Generer facture
                </button>
                @if (rental()!.invoiceId) {
                  <button (click)="downloadInvoice()"
                          class="w-full flex items-center gap-2 px-4 py-3 text-sm font-semibold text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">
                    <lucide-icon [img]="DownloadIcon" [size]="18"></lucide-icon> Telecharger facture PDF
                  </button>
                }
              </div>
            </div>

            <!-- Financial summary -->
            <div class="bg-white rounded-2xl border border-slate-100 p-6">
              <h3 class="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                <lucide-icon [img]="DollarSignIcon" [size]="18" class="text-emerald-500"></lucide-icon> Resume financier
              </h3>
              <div class="space-y-3">
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">Total</span>
                  <span class="font-bold text-slate-800">{{ rental()!.totalAmount | number:'1.2-2' }} MAD</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">Caution</span>
                  <span class="font-semibold text-slate-700">{{ rental()!.deposit | number:'1.2-2' }} MAD</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">Paye</span>
                  <span class="font-semibold text-emerald-600">{{ rental()!.paidAmount | number:'1.2-2' }} MAD</span>
                </div>
                <div class="flex justify-between text-sm pt-3 border-t border-slate-100">
                  <span class="font-bold text-slate-800">Reste</span>
                  <span class="font-extrabold text-blue-600">{{ (rental()!.totalAmount - rental()!.paidAmount) | number:'1.2-2' }} MAD</span>
                </div>
              </div>
            </div>

            <!-- Insurance -->
            @if (rental()!.insuranceName) {
              <div class="bg-white rounded-2xl border border-slate-100 p-6">
                <h3 class="text-sm font-bold text-slate-800 mb-2">Assurance</h3>
                <p class="text-sm text-slate-600">{{ rental()!.insuranceName }}</p>
              </div>
            }

            <!-- Notes -->
            @if (rental()!.notes) {
              <div class="bg-white rounded-2xl border border-slate-100 p-6">
                <h3 class="text-sm font-bold text-slate-800 mb-2">Notes</h3>
                <p class="text-sm text-slate-500">{{ rental()!.notes }}</p>
              </div>
            }
          </div>
        </div>
      } @else {
        <div class="flex items-center justify-center py-20">
          <lucide-icon [img]="LoaderIcon" [size]="32" class="animate-spin text-blue-500"></lucide-icon>
        </div>
      }
    </div>

    <!-- Departure Inspection Modal -->
    @if (showDepartureInspection()) {
      <div class="fixed inset-0 z-[70] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 modal-backdrop" (click)="showDepartureInspection.set(false)"></div>
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto modal-panel">
          <div class="flex items-center justify-between p-6 border-b border-slate-100">
            <h2 class="text-lg font-bold text-slate-800">Fiche d'inspection de depart</h2>
            <button (click)="showDepartureInspection.set(false)" class="p-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100">
              <lucide-icon [img]="XIcon" [size]="18"></lucide-icon>
            </button>
          </div>
          <form [formGroup]="departureForm" class="p-6 space-y-4">
            @if (inspectionError()) {
              <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">{{ inspectionError() }}</div>
            }
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-400 mb-1.5">Niveau de carburant (%)</label>
                <input type="range" formControlName="fuelLevel" min="0" max="100" class="w-full accent-blue-500" />
                <p class="text-xs text-slate-500 text-center mt-1">{{ departureForm.get('fuelLevel')?.value }}%</p>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-400 mb-1.5">Kilometrage</label>
                <input type="number" formControlName="mileage" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 mb-1.5">Dommages exterieurs (rayures/bosses)</label>
              <div class="grid grid-cols-2 gap-3">
                @for (face of carFaces; track face) {
                  <label class="flex items-center gap-2 text-sm text-slate-600">
                    <input type="checkbox" [formControlName]="'damage_' + face" class="rounded border-slate-300 text-blue-600" />
                    {{ face }}
                  </label>
                }
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-400 mb-1.5">Etat interieur</label>
                <select formControlName="interiorCondition" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none">
                  <option value="BON">Bon</option>
                  <option value="ACCEPTABLE">Acceptable</option>
                  <option value="MAUVAIS">Mauvais</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-400 mb-1.5">Etat des pneus</label>
                <select formControlName="tireCondition" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none">
                  <option value="BON">Bon</option>
                  <option value="ACCEPTABLE">Acceptable</option>
                  <option value="MAUVAIS">Mauvais</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 mb-1.5">Commentaires</label>
              <textarea formControlName="comments" rows="3" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none resize-none focus:border-blue-500"></textarea>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 mb-1.5">Photos</label>
              <input type="file" (change)="onPhotosSelected($event)" multiple accept="image/*"
                     class="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-400 mb-1.5">Signature client</label>
                <input type="text" formControlName="clientSignature" placeholder="Nom du client" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-400 mb-1.5">Signature agent</label>
                <input type="text" formControlName="agentSignature" placeholder="Nom de l'agent" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
            </div>
          </form>
          <div class="flex justify-end gap-3 p-6 border-t border-slate-100">
            <button (click)="showDepartureInspection.set(false)" class="px-5 py-2.5 text-sm font-semibold text-slate-500 bg-slate-100 rounded-xl">Annuler</button>
            <button (click)="submitDepartureInspection()" [disabled]="inspectionSaving()"
                    class="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/25 btn-press disabled:opacity-50">
              {{ inspectionSaving() ? 'Enregistrement...' : 'Valider inspection depart' }}
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Return Inspection Modal -->
    @if (showReturnInspection()) {
      <div class="fixed inset-0 z-[70] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 modal-backdrop" (click)="showReturnInspection.set(false)"></div>
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto modal-panel">
          <div class="flex items-center justify-between p-6 border-b border-slate-100">
            <h2 class="text-lg font-bold text-slate-800">Fiche d'inspection de retour</h2>
            <button (click)="showReturnInspection.set(false)" class="p-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100">
              <lucide-icon [img]="XIcon" [size]="18"></lucide-icon>
            </button>
          </div>
          <form [formGroup]="returnForm" class="p-6 space-y-4">
            @if (inspectionError()) {
              <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">{{ inspectionError() }}</div>
            }
            <div>
              <label class="block text-xs font-bold text-slate-400 mb-1.5">Date de retour effective</label>
              <input type="date" formControlName="actualReturnDate" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500" />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-400 mb-1.5">Niveau de carburant (%)</label>
                <input type="range" formControlName="fuelLevel" min="0" max="100" class="w-full accent-blue-500" />
                <p class="text-xs text-slate-500 text-center mt-1">{{ returnForm.get('fuelLevel')?.value }}%</p>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-400 mb-1.5">Kilometrage</label>
                <input type="number" formControlName="mileage" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 mb-1.5">Dommages exterieurs (rayures/bosses)</label>
              <div class="grid grid-cols-2 gap-3">
                @for (face of carFaces; track face) {
                  <label class="flex items-center gap-2 text-sm text-slate-600">
                    <input type="checkbox" [formControlName]="'damage_' + face" class="rounded border-slate-300 text-blue-600" />
                    {{ face }}
                  </label>
                }
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-400 mb-1.5">Etat interieur</label>
                <select formControlName="interiorCondition" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none">
                  <option value="BON">Bon</option>
                  <option value="ACCEPTABLE">Acceptable</option>
                  <option value="MAUVAIS">Mauvais</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-400 mb-1.5">Etat des pneus</label>
                <select formControlName="tireCondition" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none">
                  <option value="BON">Bon</option>
                  <option value="ACCEPTABLE">Acceptable</option>
                  <option value="MAUVAIS">Mauvais</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 mb-1.5">Commentaires</label>
              <textarea formControlName="comments" rows="3" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none resize-none focus:border-blue-500"></textarea>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-400 mb-1.5">Photos</label>
              <input type="file" (change)="onReturnPhotosSelected($event)" multiple accept="image/*"
                     class="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-400 mb-1.5">Signature client</label>
                <input type="text" formControlName="clientSignature" placeholder="Nom du client" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-400 mb-1.5">Signature agent</label>
                <input type="text" formControlName="agentSignature" placeholder="Nom de l'agent" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500" />
              </div>
            </div>
          </form>
          <div class="flex justify-end gap-3 p-6 border-t border-slate-100">
            <button (click)="showReturnInspection.set(false)" class="px-5 py-2.5 text-sm font-semibold text-slate-500 bg-slate-100 rounded-xl">Annuler</button>
            <button (click)="submitReturnInspection()" [disabled]="inspectionSaving()"
                    class="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl shadow-lg shadow-emerald-500/25 btn-press disabled:opacity-50">
              {{ inspectionSaving() ? 'Enregistrement...' : 'Valider inspection retour' }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class RentalDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(ApiService);
  private fb = inject(FormBuilder);

  ArrowLeftIcon = ArrowLeft; CheckCircleIcon = CheckCircle; CircleIcon = Circle;
  CarIcon = Car; UserIcon = User; CalendarDaysIcon = CalendarDays;
  FileTextIcon = FileText; CreditCardIcon = CreditCard; ClipboardCheckIcon = ClipboardCheck;
  KeyIcon = Key; Undo2Icon = Undo2; ReceiptIcon = Receipt; DollarSignIcon = DollarSign;
  XIcon = X; LoaderIcon = Loader2; DownloadIcon = Download; CameraIcon = Camera;

  rental = signal<RentalDetail | null>(null);
  showDepartureInspection = signal(false);
  showReturnInspection = signal(false);
  inspectionSaving = signal(false);
  inspectionError = signal('');

  carFaces = ['Avant', 'Arriere', 'Gauche', 'Droite'];
  departurePhotos: File[] = [];
  returnPhotos: File[] = [];

  departureForm: FormGroup = this.fb.group({
    fuelLevel: [100],
    mileage: [0, Validators.required],
    damage_Avant: [false],
    damage_Arriere: [false],
    damage_Gauche: [false],
    damage_Droite: [false],
    interiorCondition: ['BON'],
    tireCondition: ['BON'],
    comments: [''],
    clientSignature: [''],
    agentSignature: ['']
  });

  returnForm: FormGroup = this.fb.group({
    actualReturnDate: ['', Validators.required],
    fuelLevel: [100],
    mileage: [0, Validators.required],
    damage_Avant: [false],
    damage_Arriere: [false],
    damage_Gauche: [false],
    damage_Droite: [false],
    interiorCondition: ['BON'],
    tireCondition: ['BON'],
    comments: [''],
    clientSignature: [''],
    agentSignature: ['']
  });

  stages = computed<Stage[]>(() => {
    const r = this.rental();
    if (!r) return [];
    const status = r.status;
    const hasDep = r.hasDepartureInspection;
    const hasRet = r.hasReturnInspection;
    const hasInvoice = !!r.invoiceId;
    const isPaid = r.invoiceStatus === 'PAID';
    const isClosed = status === 'RETURNED' || status === 'CLOSED';

    return [
      { label: 'Reservation creee', icon: this.CalendarDaysIcon, done: true, active: false },
      {
        label: 'Inspection depart', icon: this.ClipboardCheckIcon,
        done: hasDep, active: !hasDep && status === 'RESERVED',
        actionLabel: !hasDep && status === 'RESERVED' ? 'Remplir fiche depart' : undefined,
        actionFn: !hasDep && status === 'RESERVED' ? () => this.showDepartureInspection.set(true) : undefined
      },
      {
        label: 'Vehicule remis au client', icon: this.KeyIcon,
        done: status === 'ACTIVE' || isClosed, active: hasDep && status === 'RESERVED',
        actionLabel: hasDep && status === 'RESERVED' ? 'Confirmer remise des cles' : undefined,
        actionFn: hasDep && status === 'RESERVED' ? () => this.confirmHandover() : undefined
      },
      { label: 'Location en cours', icon: this.CarIcon, done: isClosed, active: status === 'ACTIVE' },
      {
        label: 'Retour vehicule', icon: this.Undo2Icon,
        done: isClosed, active: status === 'ACTIVE',
        actionLabel: status === 'ACTIVE' ? 'Enregistrer retour' : undefined,
        actionFn: status === 'ACTIVE' ? () => this.showReturnInspection.set(true) : undefined
      },
      { label: 'Inspection retour', icon: this.ClipboardCheckIcon, done: hasRet, active: isClosed && !hasRet },
      {
        label: 'Facturation', icon: this.ReceiptIcon,
        done: hasInvoice, active: isClosed && !hasInvoice,
        linkLabel: hasInvoice ? 'Voir facture' : undefined,
        linkRoute: hasInvoice ? '/backoffice/billing' : undefined
      },
      { label: 'Paiement', icon: this.DollarSignIcon, done: isPaid, active: hasInvoice && !isPaid },
      { label: 'Cloturee', icon: this.CheckCircleIcon, done: status === 'CLOSED', active: false }
    ];
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadRental(id);
    }
  }

  private loadRental(id: string): void {
    this.api.get<RentalDetail>(`/rentals/${id}`).subscribe({
      next: r => this.rental.set(r),
      error: () => this.router.navigate(['/backoffice/rentals'])
    });
  }

  onPhotosSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.departurePhotos = Array.from(input.files);
    }
  }

  onReturnPhotosSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.returnPhotos = Array.from(input.files);
    }
  }

  submitDepartureInspection(): void {
    this.inspectionSaving.set(true);
    this.inspectionError.set('');
    const formVal = this.departureForm.getRawValue();
    const payload = {
      type: 'DEPARTURE',
      fuelLevel: formVal.fuelLevel,
      mileage: formVal.mileage,
      damages: {
        front: formVal.damage_Avant,
        rear: formVal.damage_Arriere,
        left: formVal.damage_Gauche,
        right: formVal.damage_Droite
      },
      interiorCondition: formVal.interiorCondition,
      tireCondition: formVal.tireCondition,
      comments: formVal.comments,
      clientSignature: formVal.clientSignature,
      agentSignature: formVal.agentSignature
    };

    const rentalId = this.rental()!.id;
    this.api.post<any>(`/rentals/${rentalId}/inspection`, payload).subscribe({
      next: () => {
        this.inspectionSaving.set(false);
        this.showDepartureInspection.set(false);
        this.loadRental(rentalId);
      },
      error: (err: any) => {
        this.inspectionSaving.set(false);
        this.inspectionError.set(err?.error?.message || 'Erreur lors de l\'enregistrement.');
      }
    });
  }

  submitReturnInspection(): void {
    this.inspectionSaving.set(true);
    this.inspectionError.set('');
    const formVal = this.returnForm.getRawValue();
    const payload = {
      actualReturnDate: formVal.actualReturnDate,
      type: 'RETURN',
      fuelLevel: formVal.fuelLevel,
      mileage: formVal.mileage,
      damages: {
        front: formVal.damage_Avant,
        rear: formVal.damage_Arriere,
        left: formVal.damage_Gauche,
        right: formVal.damage_Droite
      },
      interiorCondition: formVal.interiorCondition,
      tireCondition: formVal.tireCondition,
      comments: formVal.comments,
      clientSignature: formVal.clientSignature,
      agentSignature: formVal.agentSignature
    };

    const rentalId = this.rental()!.id;
    this.api.post<any>(`/rentals/${rentalId}/return`, payload).subscribe({
      next: () => {
        this.inspectionSaving.set(false);
        this.showReturnInspection.set(false);
        this.loadRental(rentalId);
      },
      error: (err: any) => {
        this.inspectionSaving.set(false);
        this.inspectionError.set(err?.error?.message || 'Erreur lors de l\'enregistrement.');
      }
    });
  }

  confirmHandover(): void {
    const rentalId = this.rental()!.id;
    this.api.patch<any>(`/rentals/${rentalId}/handover`).subscribe({
      next: () => this.loadRental(rentalId),
      error: () => {}
    });
  }

  generateInvoice(): void {
    const rentalId = this.rental()!.id;
    this.api.post<any>(`/rentals/${rentalId}/invoice`, {}).subscribe({
      next: () => this.loadRental(rentalId),
      error: () => {}
    });
  }

  downloadInvoice(): void {
    const invoiceId = this.rental()!.invoiceId;
    if (!invoiceId) return;
    this.api.getBlob(`/invoices/${invoiceId}/pdf`).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `facture-${invoiceId}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      },
      error: () => {}
    });
  }
}
