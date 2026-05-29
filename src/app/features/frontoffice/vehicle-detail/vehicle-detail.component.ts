import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { LucideAngularModule, Star, Users, Settings2, Fuel, DoorOpen, Gauge, ArrowLeft, Shield, CalendarDays, ChevronLeft, ChevronRight, Info, Car, Package, MapPin, Building2, Heart } from 'lucide-angular';
import { ApiService } from '../../../core/services/api.service';

interface VehicleDetail {
  id: string; licensePlate: string; color: string; mileage: number; dailyRate: number; status: string; photoUrl: string;
  vehicleModel: {
    id: string; name: string; horsePower: number; doorCount: number; seatCount: number; trunkVolume: number;
    fuelType: string; transmissionType: string; year: number;
    brand: { id: string; name: string };
  };
  category: { id: string; name: string };
  agencyName?: string;
  agencyId?: string;
}

interface InsuranceOption { id: string; name: string; description: string; coverageType: string; dailyRate: number; provider: string }

@Component({
  selector: 'app-vehicle-detail',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, DecimalPipe, LucideAngularModule],
  template: `
    <div class="pt-20 min-h-screen bg-slate-50">
      @if (vehicle()) {
        <!-- Hero Section -->
        <div class="relative">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
            <a routerLink="/search" class="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors mb-4">
              <lucide-icon [img]="ArrowLeftIcon" [size]="16"></lucide-icon>
              Retour aux resultats
            </a>
          </div>

          <!-- Large photo -->
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="relative rounded-2xl overflow-hidden bg-slate-100 h-72 sm:h-[28rem] mb-8">
              @if (vehicle()!.photoUrl) {
                <img [src]="vehicle()!.photoUrl" [alt]="vehicle()!.vehicleModel.brand.name + ' ' + vehicle()!.vehicleModel.name"
                     class="w-full h-full object-cover" />
              } @else {
                <div class="w-full h-full bg-gradient-to-br from-blue-100 via-slate-100 to-indigo-100 flex items-center justify-center">
                  <lucide-icon [img]="CarIcon" [size]="80" class="text-slate-300"></lucide-icon>
                </div>
              }
              <!-- Navigation arrows -->
              @if (vehicle()!.photoUrl) {
                <button (click)="prevImage()" class="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-slate-600 hover:bg-white transition-all shadow-lg">
                  <lucide-icon [img]="ChevronLeftIcon" [size]="20"></lucide-icon>
                </button>
                <button (click)="nextImage()" class="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-slate-600 hover:bg-white transition-all shadow-lg">
                  <lucide-icon [img]="ChevronRightIcon" [size]="20"></lucide-icon>
                </button>
              }
              <!-- Category badge overlay -->
              <div class="absolute top-4 left-4 flex items-center gap-2">
                <span class="px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm rounded-xl shadow-md"
                      [class]="getCategoryBadgeClass(vehicle()!.category.name)">
                  {{ vehicle()!.category.name }}
                </span>
              </div>
              <!-- Favorite button -->
              <button (click)="isFavorited.set(!isFavorited())"
                      class="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center transition-all hover:bg-white hover:scale-110 shadow-md"
                      [class]="isFavorited() ? 'text-rose-500' : 'text-slate-400'">
                <lucide-icon [img]="HeartIcon" [size]="20"></lucide-icon>
              </button>
            </div>
          </div>
        </div>

        <!-- Content: 2-column layout -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Left (2/3): Vehicle info -->
            <div class="lg:col-span-2 space-y-8">
              <!-- Title -->
              <div>
                <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-2">
                  {{ vehicle()!.vehicleModel.brand.name }} {{ vehicle()!.vehicleModel.name }}
                </h1>
                <div class="flex flex-wrap items-center gap-3 text-sm">
                  <span class="px-3 py-1 bg-blue-50 text-blue-600 font-semibold rounded-lg">{{ vehicle()!.category.name }}</span>
                  @if (vehicle()!.vehicleModel.year) {
                    <span class="text-slate-400 font-medium">{{ vehicle()!.vehicleModel.year }}</span>
                  }
                  @if (vehicle()!.color) {
                    <span class="text-slate-400 font-medium">{{ vehicle()!.color }}</span>
                  }
                </div>
              </div>

              <!-- Specs Grid (4 cols) -->
              <div>
                <h2 class="text-lg font-bold text-slate-900 mb-4">Caracteristiques</h2>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  @for (spec of specs(); track spec.label) {
                    <div class="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                      <div class="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-3">
                        <lucide-icon [img]="spec.icon" [size]="20" class="text-blue-500"></lucide-icon>
                      </div>
                      <p class="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">{{ spec.label }}</p>
                      <p class="text-sm font-bold text-slate-800">{{ spec.value }}</p>
                    </div>
                  }
                </div>
              </div>

              <!-- Agency Card -->
              <div>
                <h2 class="text-lg font-bold text-slate-900 mb-4">Agence</h2>
                <div class="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex items-center gap-4">
                  <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shrink-0">
                    <lucide-icon [img]="Building2Icon" [size]="24" class="text-white"></lucide-icon>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-base font-bold text-slate-900">{{ vehicle()!.agencyName || 'Agence KarFlow' }}</p>
                    <p class="text-xs text-slate-400 mt-0.5">Location de vehicules</p>
                  </div>
                  @if (vehicle()!.agencyId) {
                    <a [routerLink]="['/agencies', vehicle()!.agencyId]"
                       class="px-4 py-2 text-xs font-semibold text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors shrink-0">
                      Voir l'agence
                    </a>
                  }
                </div>
              </div>

              <!-- Description -->
              <div>
                <h2 class="text-lg font-bold text-slate-900 mb-4">Description</h2>
                <p class="text-sm text-slate-600 leading-relaxed">
                  Le {{ vehicle()!.vehicleModel.brand.name }} {{ vehicle()!.vehicleModel.name }} est un vehicule {{ vehicle()!.category.name.toLowerCase() }}
                  ideal pour vos deplacements. Avec {{ vehicle()!.vehicleModel.seatCount || 5 }} places et une transmission
                  {{ getTransmissionLabel(vehicle()!.vehicleModel.transmissionType) }},
                  il offre un confort optimal pour tous vos trajets. Kilometrage actuel : {{ vehicle()!.mileage | number:'1.0-0' }} km.
                </p>
              </div>

              <!-- Reviews -->
              <div>
                <h2 class="text-lg font-bold text-slate-900 mb-4">Avis clients</h2>
                <div class="space-y-4">
                  @for (review of reviews; track review.name) {
                    <div class="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                      <div class="flex items-center gap-3 mb-3">
                        <div class="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                          {{ review.name[0] }}
                        </div>
                        <div class="flex-1">
                          <p class="text-sm font-bold text-slate-800">{{ review.name }}</p>
                          <p class="text-xs text-slate-400">{{ review.date }}</p>
                        </div>
                        <div class="flex items-center gap-0.5 text-amber-400">
                          @for (s of [1,2,3,4,5]; track s) {
                            <lucide-icon [img]="StarIcon" [size]="12"></lucide-icon>
                          }
                        </div>
                      </div>
                      <p class="text-sm text-slate-600">{{ review.text }}</p>
                    </div>
                  }
                </div>
              </div>
            </div>

            <!-- Right (1/3): Sticky Booking Card -->
            <div class="lg:col-span-1">
              <div class="bg-white rounded-2xl border border-slate-200 p-6 sticky top-28 shadow-xl shadow-slate-200/50">
                <!-- Price -->
                <div class="mb-6">
                  <span class="text-3xl font-extrabold text-blue-600">{{ vehicle()!.dailyRate }}</span>
                  <span class="text-sm text-slate-400"> MAD / jour</span>
                </div>

                <!-- Date pickers -->
                <div class="space-y-3 mb-6">
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Date de depart</label>
                    <div class="relative">
                      <lucide-icon [img]="CalendarIcon" [size]="14" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></lucide-icon>
                      <input type="date" [formControl]="bookingStartCtrl" class="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all" />
                    </div>
                  </div>
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Date de retour</label>
                    <div class="relative">
                      <lucide-icon [img]="CalendarIcon" [size]="14" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></lucide-icon>
                      <input type="date" [formControl]="bookingEndCtrl" class="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all" />
                    </div>
                  </div>
                </div>

                <!-- Insurance selector -->
                <div class="mb-6">
                  <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Assurance (optionnel)</label>
                  <div class="relative">
                    <lucide-icon [img]="ShieldIcon" [size]="14" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></lucide-icon>
                    <select [formControl]="selectedInsuranceCtrl" class="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-blue-500 appearance-none cursor-pointer">
                      <option value="">Aucune</option>
                      @for (ins of insurances(); track ins.id) {
                        <option [value]="ins.id">{{ ins.name }} (+{{ ins.dailyRate }} MAD/j)</option>
                      }
                    </select>
                  </div>
                </div>

                <!-- Summary -->
                @if (bookingDays() > 0) {
                  <div class="space-y-2 mb-6 pb-6 border-b border-slate-100">
                    <div class="flex justify-between text-sm">
                      <span class="text-slate-500">{{ vehicle()!.dailyRate }} MAD x {{ bookingDays() }} jours</span>
                      <span class="font-semibold text-slate-800">{{ vehicle()!.dailyRate * bookingDays() | number:'1.2-2' }} MAD</span>
                    </div>
                    @if (selectedInsurance()) {
                      <div class="flex justify-between text-sm">
                        <span class="text-slate-500">{{ selectedInsurance()!.name }}</span>
                        <span class="font-semibold text-slate-800">{{ selectedInsurance()!.dailyRate * bookingDays() | number:'1.2-2' }} MAD</span>
                      </div>
                    }
                    <div class="flex justify-between text-base pt-2">
                      <span class="font-bold text-slate-900">Total</span>
                      <span class="font-extrabold text-blue-600">{{ totalPrice() | number:'1.2-2' }} MAD</span>
                    </div>
                  </div>
                }

                <button (click)="goToBooking()" class="w-full py-3.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all btn-press">
                  Reserver ce vehicule
                </button>

                <div class="flex items-center gap-2 mt-4 text-xs text-slate-400">
                  <lucide-icon [img]="InfoIcon" [size]="14" class="shrink-0"></lucide-icon>
                  Annulation gratuite jusqu'a 24h avant
                </div>
              </div>
            </div>
          </div>
        </div>
      } @else if (loading()) {
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div class="h-96 fo-skeleton rounded-2xl mb-8"></div>
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div class="lg:col-span-2 space-y-4">
              <div class="h-10 fo-skeleton w-2/3"></div>
              <div class="h-6 fo-skeleton w-1/3"></div>
              <div class="grid grid-cols-4 gap-4 mt-8">
                @for (s of [1,2,3,4,5,6,7,8]; track s) { <div class="h-24 fo-skeleton rounded-2xl"></div> }
              </div>
            </div>
            <div class="h-96 fo-skeleton rounded-2xl"></div>
          </div>
        </div>
      }
    </div>
  `
})
export class VehicleDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(ApiService);

  StarIcon = Star; UsersIcon = Users; SettingsIcon = Settings2; FuelIcon = Fuel;
  DoorIcon = DoorOpen; GaugeIcon = Gauge; ArrowLeftIcon = ArrowLeft;
  ShieldIcon = Shield; CalendarIcon = CalendarDays; ChevronLeftIcon = ChevronLeft;
  ChevronRightIcon = ChevronRight; InfoIcon = Info; CarIcon = Car;
  PackageIcon = Package; MapPinIcon = MapPin; Building2Icon = Building2; HeartIcon = Heart;

  vehicle = signal<VehicleDetail | null>(null);
  insurances = signal<InsuranceOption[]>([]);
  loading = signal(true);
  currentImage = signal(0);
  isFavorited = signal(false);

  bookingStartCtrl = new FormControl('');
  bookingEndCtrl = new FormControl('');
  selectedInsuranceCtrl = new FormControl('');

  reviews = [
    { name: 'Amine B.', date: '15 mars 2026', text: 'Vehicule en excellent etat, agence ponctuelle. Je recommande vivement !' },
    { name: 'Sara K.', date: '10 mars 2026', text: 'Tres bon rapport qualite-prix. La voiture etait propre et bien entretenue.' },
    { name: 'Karim L.', date: '5 mars 2026', text: 'Processus de reservation simple et rapide. Le vehicule correspondait parfaitement a la description.' }
  ];

  private fuelLabels: Record<string, string> = {
    'DIESEL': 'Diesel', 'GASOLINE': 'Essence', 'ELECTRIC': 'Électrique', 'HYBRID': 'Hybride'
  };

  private transmissionLabels: Record<string, string> = {
    'MANUAL': 'Manuelle', 'AUTOMATIC': 'Automatique'
  };

  getFuelLabel(fuelType: string): string {
    return this.fuelLabels[fuelType] || fuelType || 'Diesel';
  }

  getTransmissionLabel(transmissionType: string): string {
    return this.transmissionLabels[transmissionType] || transmissionType || 'Manuelle';
  }

  getCategoryBadgeClass(categoryName: string): string {
    const name = (categoryName || '').toLowerCase();
    if (name.includes('conomique') || name.includes('economique')) return 'bg-blue-500/90';
    if (name.includes('confort')) return 'bg-emerald-500/90';
    if (name.includes('suv')) return 'bg-purple-500/90';
    if (name.includes('premium') || name.includes('luxe')) return 'bg-amber-500/90';
    return 'bg-blue-500/90';
  }

  specs = computed(() => {
    const v = this.vehicle();
    if (!v) return [];
    return [
      { icon: Users, label: 'Places', value: `${v.vehicleModel.seatCount || 5} places` },
      { icon: DoorOpen, label: 'Portes', value: `${v.vehicleModel.doorCount || 4} portes` },
      { icon: Fuel, label: 'Carburant', value: this.getFuelLabel(v.vehicleModel.fuelType) },
      { icon: Settings2, label: 'Transmission', value: this.getTransmissionLabel(v.vehicleModel.transmissionType) },
      { icon: Gauge, label: 'Puissance', value: `${v.vehicleModel.horsePower || '—'} CV` },
      { icon: Package, label: 'Coffre', value: v.vehicleModel.trunkVolume ? `${v.vehicleModel.trunkVolume} L` : '—' },
      { icon: MapPin, label: 'Kilometrage', value: `${v.mileage.toLocaleString()} km` },
      { icon: CalendarDays, label: 'Annee', value: `${v.vehicleModel.year || '—'}` }
    ];
  });

  bookingDays = computed(() => {
    const start = this.bookingStartCtrl.value;
    const end = this.bookingEndCtrl.value;
    if (!start || !end) return 0;
    const diff = Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  });

  selectedInsurance = computed(() => {
    const id = this.selectedInsuranceCtrl.value;
    if (!id) return null;
    return this.insurances().find(i => i.id === id) || null;
  });

  totalPrice = computed(() => {
    const v = this.vehicle();
    if (!v) return 0;
    const days = this.bookingDays();
    let total = v.dailyRate * days;
    const ins = this.selectedInsurance();
    if (ins) total += ins.dailyRate * days;
    return total;
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.api.get<VehicleDetail>(`/public/vehicles/${id}`).subscribe({
        next: v => { this.vehicle.set(v); this.loading.set(false); },
        error: () => { this.loading.set(false); this.router.navigate(['/search']); }
      });
    }
    this.api.getPage<InsuranceOption>('/public/insurances', 0, 20).subscribe({
      next: res => this.insurances.set(res.content),
      error: () => {}
    });
  }

  prevImage(): void {
    this.currentImage.update(i => i > 0 ? i - 1 : 0);
  }

  nextImage(): void {
    this.currentImage.update(i => i);
  }

  goToBooking(): void {
    const v = this.vehicle();
    if (!v) return;
    this.router.navigate(['/booking'], {
      queryParams: {
        vehicleId: v.id,
        startDate: this.bookingStartCtrl.value || undefined,
        endDate: this.bookingEndCtrl.value || undefined,
        insuranceId: this.selectedInsuranceCtrl.value || undefined
      }
    });
  }
}
