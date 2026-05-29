import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { LucideAngularModule, CheckCircle, Shield, Car, CalendarDays, User, CreditCard, ArrowLeft, ArrowRight, Loader2, PartyPopper, Clock } from 'lucide-angular';
import { ApiService } from '../../../core/services/api.service';
import { TokenService } from '../../../core/services/token.service';

interface VehicleInfo {
  id: string; licensePlate?: string; dailyRate: number; photoUrl?: string;
  brandName?: string; modelName?: string; categoryName?: string;
  seatCount?: number; transmissionType?: string; fuelType?: string;
  horsePower?: number; year?: number; agencyName?: string;
  vehicleModel?: { name: string; brand: { name: string }; seatCount?: number; transmissionType?: string; fuelType?: string };
  category?: { name: string };
}
interface InsuranceInfo { id: string; name: string; description: string; coverageType: string; dailyRate: number }

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, DecimalPipe, LucideAngularModule],
  template: `
    <div class="pt-24 pb-20 min-h-screen bg-slate-50">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

        @if (step() < 4) {
          <!-- Stepper -->
          <div class="flex items-center justify-center gap-4 mb-12">
            @for (s of stepLabels; track s.num; let i = $index) {
              <div class="flex items-center gap-3">
                <div class="flex items-center gap-2">
                  <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300"
                       [class]="step() > s.num ? 'bg-emerald-500 text-white' : step() === s.num ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-200 text-slate-400'">
                    @if (step() > s.num) {
                      <lucide-icon [img]="CheckCircleIcon" [size]="16"></lucide-icon>
                    } @else {
                      {{ s.num }}
                    }
                  </div>
                  <span class="hidden sm:block text-sm font-semibold" [class]="step() >= s.num ? 'text-slate-800' : 'text-slate-400'">{{ s.label }}</span>
                </div>
                @if (i < stepLabels.length - 1) {
                  <div class="w-12 h-0.5 rounded-full" [class]="step() > s.num ? 'bg-emerald-500' : 'bg-slate-200'"></div>
                }
              </div>
            }
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Main Content -->
            <div class="lg:col-span-2">
              <!-- Step 1: Informations -->
              @if (step() === 1) {
                <div class="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8" style="animation: fo-fade-in 0.3s ease-out both;">
                  <h2 class="text-xl font-bold text-slate-900 mb-6">Vos informations</h2>
                  @if (!isLoggedIn()) {
                    <p class="text-sm text-slate-500 mb-6">Connectez-vous ou remplissez vos informations pour continuer.</p>
                    <div class="mb-6">
                      <a routerLink="/login" [queryParams]="{ returnUrl: '/booking' }" class="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 transition-colors">
                        Se connecter
                      </a>
                      <span class="mx-4 text-sm text-slate-400">ou</span>
                    </div>
                  }
                  <form [formGroup]="clientForm" class="space-y-4">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Prenom *</label>
                        <input type="text" formControlName="firstName" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                               [class.border-rose-400]="clientForm.get('firstName')?.touched && clientForm.get('firstName')?.invalid" />
                      </div>
                      <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Nom *</label>
                        <input type="text" formControlName="lastName" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                               [class.border-rose-400]="clientForm.get('lastName')?.touched && clientForm.get('lastName')?.invalid" />
                      </div>
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Email *</label>
                      <input type="email" formControlName="email" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                             [class.border-rose-400]="clientForm.get('email')?.touched && clientForm.get('email')?.invalid" />
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Telephone *</label>
                      <input type="tel" formControlName="phone" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                             [class.border-rose-400]="clientForm.get('phone')?.touched && clientForm.get('phone')?.invalid" />
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Numero de permis</label>
                      <input type="text" formControlName="licenseNumber" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                    </div>
                  </form>
                  @if (error()) {
                    <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600 mt-4">{{ error() }}</div>
                  }
                </div>
              }

              <!-- Step 2: Options & Insurance -->
              @if (step() === 2) {
                <div class="space-y-6" style="animation: fo-fade-in 0.3s ease-out both;">
                  <!-- Date selection -->
                  <div class="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8">
                    <h2 class="text-xl font-bold text-slate-900 mb-6">Dates de location</h2>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Date de debut *</label>
                        <div class="relative">
                          <lucide-icon [img]="CalendarIcon" [size]="18" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></lucide-icon>
                          <input type="date" [value]="startDate" (change)="startDate = $any($event.target).value"
                                 [min]="today"
                                 class="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                        </div>
                      </div>
                      <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Date de fin *</label>
                        <div class="relative">
                          <lucide-icon [img]="CalendarIcon" [size]="18" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></lucide-icon>
                          <input type="date" [value]="endDate" (change)="endDate = $any($event.target).value"
                                 [min]="startDate || today"
                                 class="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                        </div>
                      </div>
                    </div>
                    @if (bookingDays() > 0) {
                      <p class="text-sm text-emerald-600 font-semibold mt-3">{{ bookingDays() }} jour(s) de location</p>
                    } @else if (startDate && endDate) {
                      <p class="text-sm text-rose-500 font-semibold mt-3">La date de fin doit etre apres la date de debut</p>
                    }
                  </div>

                  <div class="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8">
                    <h2 class="text-xl font-bold text-slate-900 mb-6">Choisir une assurance</h2>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <!-- No insurance -->
                      <div (click)="selectedInsuranceId = ''" class="relative cursor-pointer rounded-xl border-2 p-5 transition-all duration-200"
                           [class]="!selectedInsuranceId ? 'border-blue-500 bg-blue-50/50 shadow-md' : 'border-slate-200 hover:border-slate-300'">
                        <h3 class="text-sm font-bold text-slate-800 mb-1">Sans assurance</h3>
                        <p class="text-xs text-slate-400">Pas de couverture supplementaire</p>
                        <p class="text-lg font-extrabold text-slate-800 mt-3">0 <span class="text-xs font-normal text-slate-400">MAD/jour</span></p>
                      </div>
                      @for (ins of insurances(); track ins.id) {
                        <div (click)="selectedInsuranceId = ins.id" class="relative cursor-pointer rounded-xl border-2 p-5 transition-all duration-200"
                             [class]="selectedInsuranceId === ins.id ? 'border-blue-500 bg-blue-50/50 shadow-md' : 'border-slate-200 hover:border-slate-300'">
                          @if (ins.coverageType === 'STANDARD') {
                            <div class="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-full uppercase">Recommande</div>
                          }
                          <h3 class="text-sm font-bold text-slate-800 mb-1">{{ ins.name }}</h3>
                          <p class="text-xs text-slate-400 line-clamp-2">{{ ins.description || ins.coverageType }}</p>
                          <p class="text-lg font-extrabold text-blue-600 mt-3">{{ ins.dailyRate }} <span class="text-xs font-normal text-slate-400">MAD/jour</span></p>
                        </div>
                      }
                    </div>
                  </div>

                  <div class="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8">
                    <h2 class="text-xl font-bold text-slate-900 mb-4">Notes supplementaires</h2>
                    <textarea [formControl]="notesCtrl" rows="3" placeholder="Informations supplementaires pour l'agence..."
                              class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 resize-none"></textarea>
                  </div>
                </div>
              }

              <!-- Step 3: Confirmation -->
              @if (step() === 3) {
                <div class="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8" style="animation: fo-fade-in 0.3s ease-out both;">
                  <h2 class="text-xl font-bold text-slate-900 mb-6">Recapitulatif</h2>

                  <div class="space-y-4 mb-8">
                    <div class="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                      <div class="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                        <lucide-icon [img]="CarIcon" [size]="24" class="text-blue-600"></lucide-icon>
                      </div>
                      <div>
                        <p class="text-sm font-bold text-slate-800">{{ vehicleName() }}</p>
                        <p class="text-xs text-slate-400">{{ vehicle()?.categoryName || vehicle()?.category?.name }} — {{ vehicle()?.agencyName }}</p>
                      </div>
                    </div>

                    <div class="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                      <div class="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                        <lucide-icon [img]="CalendarIcon" [size]="24" class="text-emerald-600"></lucide-icon>
                      </div>
                      <div>
                        <p class="text-sm font-bold text-slate-800">{{ startDate }} → {{ endDate }}</p>
                        <p class="text-xs text-slate-400">{{ bookingDays() }} jours</p>
                      </div>
                    </div>

                    <div class="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                      <div class="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                        <lucide-icon [img]="UserIcon" [size]="24" class="text-indigo-600"></lucide-icon>
                      </div>
                      <div>
                        <p class="text-sm font-bold text-slate-800">{{ clientForm.get('firstName')?.value }} {{ clientForm.get('lastName')?.value }}</p>
                        <p class="text-xs text-slate-400">{{ clientForm.get('email')?.value }} — {{ clientForm.get('phone')?.value }}</p>
                      </div>
                    </div>
                  </div>

                  @if (error()) {
                    <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600 mb-6">{{ error() }}</div>
                  }

                  <label class="flex items-start gap-3 cursor-pointer mb-6">
                    <input type="checkbox" [formControl]="acceptTermsCtrl" class="w-5 h-5 rounded border-slate-300 text-blue-600 mt-0.5" />
                    <span class="text-sm text-slate-600">J'accepte les <a href="#" class="text-blue-600 underline">conditions generales</a> et la <a href="#" class="text-blue-600 underline">politique de confidentialite</a>.</span>
                  </label>
                </div>
              }

              <!-- Navigation -->
              @if (step() < 4) {
                <div class="flex items-center justify-between mt-6">
                  @if (step() > 1) {
                    <button (click)="prevStep()" class="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                      <lucide-icon [img]="ArrowLeftIcon" [size]="16"></lucide-icon> Retour
                    </button>
                  } @else {
                    <div></div>
                  }

                  @if (step() < 3) {
                    <button (click)="nextStep()" class="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl shadow-lg shadow-blue-500/25 btn-press">
                      Continuer <lucide-icon [img]="ArrowRightIcon" [size]="16"></lucide-icon>
                    </button>
                  } @else {
                    <button (click)="confirmBooking()" [disabled]="submitting()"
                            class="flex items-center gap-2 px-8 py-3.5 text-sm font-bold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl shadow-lg shadow-emerald-500/25 btn-press disabled:opacity-50">
                      @if (submitting()) {
                        <lucide-icon [img]="LoaderIcon" [size]="16" class="animate-spin"></lucide-icon> Confirmation...
                      } @else {
                        <lucide-icon [img]="CheckCircleIcon" [size]="16"></lucide-icon> Confirmer la reservation
                      }
                    </button>
                  }
                </div>
              }
            </div>

            <!-- Sidebar Recap -->
            <div class="lg:col-span-1">
              <div class="bg-white rounded-2xl border border-slate-100 p-6 sticky top-28">
                <h3 class="text-sm font-bold text-slate-800 mb-4">Votre reservation</h3>
                @if (vehicle()) {
                  <div class="rounded-xl overflow-hidden h-32 bg-gradient-to-br from-slate-100 to-slate-200 mb-4 flex items-center justify-center">
                    @if (vehicle()!.photoUrl) {
                      <img [src]="vehicle()!.photoUrl" alt="" class="w-full h-full object-cover" />
                    } @else {
                      <lucide-icon [img]="CarIcon" [size]="32" class="text-slate-300"></lucide-icon>
                    }
                  </div>
                  <p class="text-sm font-bold text-slate-800">{{ vehicleName() }}</p>
                  <p class="text-xs text-slate-400 mb-4">{{ vehicle()!.categoryName || vehicle()!.category?.name }}</p>

                  <div class="space-y-2 pt-4 border-t border-slate-100">
                    <div class="flex justify-between text-sm">
                      <span class="text-slate-500">{{ vehicle()!.dailyRate }} MAD x {{ bookingDays() }} jours</span>
                      <span class="font-semibold">{{ vehicle()!.dailyRate * bookingDays() | number:'1.2-2' }} MAD</span>
                    </div>
                    @if (getInsurance()) {
                      <div class="flex justify-between text-sm">
                        <span class="text-slate-500">{{ getInsurance()!.name }}</span>
                        <span class="font-semibold">{{ getInsurance()!.dailyRate * bookingDays() | number:'1.2-2' }} MAD</span>
                      </div>
                    }
                    <div class="flex justify-between pt-3 border-t border-slate-100">
                      <span class="font-bold text-slate-900">Total</span>
                      <span class="text-xl font-extrabold text-blue-600">{{ totalPrice() | number:'1.2-2' }} MAD</span>
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        }

        <!-- Step 4: Confirmation Success -->
        @if (step() === 4) {
          <div class="max-w-xl mx-auto text-center py-12" style="animation: fo-fade-in 0.4s ease-out both;">
            <div class="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6 fo-check-bounce">
              <lucide-icon [img]="CheckCircleIcon" [size]="40" class="text-emerald-500"></lucide-icon>
            </div>
            <h1 class="text-3xl font-extrabold text-slate-900 mb-3">Reservation creee avec succes !</h1>
            @if (reservationNumber()) {
              <p class="text-slate-500 mb-2">Numero de reservation : <strong class="text-blue-600 font-mono">{{ reservationNumber() }}</strong></p>
            }
            <div class="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl mb-6">
              <lucide-icon [img]="ClockIcon" [size]="16" class="text-amber-500"></lucide-icon>
              <span class="text-sm font-semibold text-amber-700">En attente de confirmation par l'agence</span>
            </div>
            <p class="text-sm text-slate-400 mb-2">Paiement sur place a l'agence.</p>
            <p class="text-sm text-slate-400 mb-8">Un email de confirmation sera envoye a <strong>{{ clientForm.get('email')?.value }}</strong></p>

            <div class="bg-white rounded-2xl border border-slate-100 p-6 text-left mb-8">
              <div class="space-y-3">
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">Vehicule</span>
                  <span class="font-semibold text-slate-800">{{ vehicleName() }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">Periode</span>
                  <span class="font-semibold text-slate-800">{{ startDate }} → {{ endDate }}</span>
                </div>
                @if (getInsurance()) {
                  <div class="flex justify-between text-sm">
                    <span class="text-slate-400">Assurance</span>
                    <span class="font-semibold text-slate-800">{{ getInsurance()!.name }}</span>
                  </div>
                }
                <div class="flex justify-between text-sm">
                  <span class="text-slate-400">Montant estime</span>
                  <span class="font-bold text-blue-600">{{ totalPrice() | number:'1.2-2' }} MAD</span>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-center gap-4">
              <a routerLink="/account/reservations" class="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 btn-press">
                Voir mes reservations
              </a>
              <a routerLink="/" class="px-6 py-3 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50">
                Retour a l'accueil
              </a>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class BookingComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(ApiService);
  private tokenService = inject(TokenService);
  private fb = inject(FormBuilder);

  CheckCircleIcon = CheckCircle; ShieldIcon = Shield; CarIcon = Car; CalendarIcon = CalendarDays;
  UserIcon = User; CreditCardIcon = CreditCard; ArrowLeftIcon = ArrowLeft; ArrowRightIcon = ArrowRight;
  LoaderIcon = Loader2; ClockIcon = Clock;

  step = signal(1);
  vehicle = signal<VehicleInfo | null>(null);
  insurances = signal<InsuranceInfo[]>([]);
  submitting = signal(false);
  error = signal('');
  reservationNumber = signal('');

  isLoggedIn = signal(false);
  today = new Date().toISOString().split('T')[0];
  startDate = '';
  endDate = '';
  selectedInsuranceId = '';
  notesCtrl = new FormControl('');
  acceptTermsCtrl = new FormControl(false);

  // Reactive form for client info
  clientForm: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    licenseNumber: ['']
  });

  stepLabels = [
    { num: 1, label: 'Informations' },
    { num: 2, label: 'Options' },
    { num: 3, label: 'Confirmation' }
  ];

  vehicleName = computed(() => {
    const v = this.vehicle();
    if (!v) return '';
    if (v.brandName && v.modelName) return `${v.brandName} ${v.modelName}`;
    if (v.vehicleModel) return `${v.vehicleModel.brand?.name || ''} ${v.vehicleModel.name}`;
    return '';
  });

  bookingDays = computed(() => {
    if (!this.startDate || !this.endDate) return 0;
    const diff = Math.ceil((new Date(this.endDate).getTime() - new Date(this.startDate).getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  });

  totalPrice = computed(() => {
    const v = this.vehicle();
    if (!v) return 0;
    const days = this.bookingDays();
    let total = v.dailyRate * days;
    const ins = this.getInsurance();
    if (ins) total += ins.dailyRate * days;
    return total;
  });

  ngOnInit(): void {
    this.isLoggedIn.set(this.tokenService.isLoggedIn());
    const params = this.route.snapshot.queryParams;
    this.startDate = params['startDate'] || '';
    this.endDate = params['endDate'] || '';
    this.selectedInsuranceId = params['insuranceId'] || '';

    const vehicleId = params['vehicleId'];
    if (vehicleId) {
      this.api.get<VehicleInfo>(`/public/vehicles/${vehicleId}`).subscribe({
        next: v => this.vehicle.set(v),
        error: () => this.router.navigate(['/search'])
      });
    }
    this.api.getPage<InsuranceInfo>('/public/insurances', 0, 20).subscribe({
      next: res => this.insurances.set(res.content),
      error: () => {}
    });

    // Pre-fill from user if logged in
    const user = this.tokenService.getUser();
    if (user) {
      this.clientForm.patchValue({ email: user.email || '' });
    }
  }

  getInsurance(): InsuranceInfo | null {
    if (!this.selectedInsuranceId) return null;
    return this.insurances().find(i => i.id === this.selectedInsuranceId) || null;
  }

  prevStep(): void {
    this.step.update(s => s - 1);
  }

  nextStep(): void {
    if (this.step() === 1) {
      this.clientForm.markAllAsTouched();
      if (this.clientForm.invalid) {
        this.error.set('Veuillez remplir tous les champs obligatoires.');
        return;
      }
    }
    if (this.step() === 2) {
      if (!this.startDate || !this.endDate) {
        this.error.set('Veuillez selectionner les dates de location.');
        return;
      }
      if (this.bookingDays() <= 0) {
        this.error.set('La date de fin doit etre apres la date de debut.');
        return;
      }
    }
    this.error.set('');
    this.step.update(s => s + 1);
  }

  confirmBooking(): void {
    if (!this.acceptTermsCtrl.value) {
      this.error.set('Veuillez accepter les conditions generales.');
      return;
    }
    if (!this.startDate || !this.endDate) {
      this.error.set('Veuillez selectionner les dates de location.');
      return;
    }
    if (!this.vehicle()?.id) {
      this.error.set('Aucun vehicule selectionne.');
      return;
    }
    this.submitting.set(true);
    this.error.set('');

    const formVal = this.clientForm.getRawValue();

    const reservationPayload = {
      clientFirstName: formVal.firstName,
      clientLastName: formVal.lastName,
      clientEmail: formVal.email,
      clientPhone: formVal.phone,
      clientLicenseNumber: formVal.licenseNumber,
      startDate: this.startDate,
      endDate: this.endDate,
      notes: this.notesCtrl.value || '',
      vehicleId: this.vehicle()!.id,
      insuranceId: this.selectedInsuranceId || null
    };

    this.api.post<any>('/public/reservations', reservationPayload).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.reservationNumber.set(res?.reservationNumber || res?.id || '');
        this.step.set(4);
      },
      error: (err: any) => {
        this.submitting.set(false);
        const body = err?.error;
        if (body?.data && typeof body.data === 'object') {
          const msgs = Object.values(body.data).join(', ');
          this.error.set(msgs || body?.message || 'Erreur lors de la reservation.');
        } else {
          this.error.set(body?.message || err?.message || 'Erreur lors de la reservation.');
        }
      }
    });
  }
}
