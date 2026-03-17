import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { LucideAngularModule, Star, Users, Settings2, Fuel, DoorOpen, Zap, Gauge, ArrowLeft, Shield, CalendarDays, ChevronLeft, ChevronRight, Info } from 'lucide-angular';
import { ApiService } from '../../../core/services/api.service';

interface VehicleDetail {
  id: string; licensePlate: string; color: string; mileage: number; dailyRate: number; status: string; photoUrl: string;
  vehicleModel: {
    id: string; name: string; horsePower: number; doorCount: number; seatCount: number; trunkVolume: number;
    fuelType: string; transmissionType: string; year: number;
    brand: { id: string; name: string };
  };
  category: { id: string; name: string };
}

interface InsuranceOption { id: string; name: string; description: string; coverageType: string; dailyRate: number; provider: string }

@Component({
  selector: 'app-vehicle-detail',
  standalone: true,
  imports: [RouterLink, FormsModule, DecimalPipe, LucideAngularModule],
  template: `
    <div class="pt-20 min-h-screen bg-white">
      @if (vehicle()) {
        <!-- Gallery -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <a routerLink="/search" class="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors mb-6">
            <lucide-icon [img]="ArrowLeftIcon" [size]="16"></lucide-icon>
            Retour aux resultats
          </a>

          <div class="grid grid-cols-1 lg:grid-cols-4 gap-3 mb-8">
            <div class="lg:col-span-3 relative rounded-2xl overflow-hidden bg-slate-100 h-72 sm:h-96">
              <img [src]="galleryImages[currentImage()]" alt="" class="w-full h-full object-cover" />
              <button (click)="prevImage()" class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-slate-600 hover:bg-white transition-all shadow-lg">
                <lucide-icon [img]="ChevronLeftIcon" [size]="20"></lucide-icon>
              </button>
              <button (click)="nextImage()" class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-slate-600 hover:bg-white transition-all shadow-lg">
                <lucide-icon [img]="ChevronRightIcon" [size]="20"></lucide-icon>
              </button>
              <div class="absolute bottom-3 left-3">
                <span class="px-3 py-1 text-xs font-bold text-white bg-blue-500/90 backdrop-blur-sm rounded-lg">{{ vehicle()!.category.name }}</span>
              </div>
            </div>
            <div class="hidden lg:grid grid-rows-3 gap-3">
              @for (img of galleryImages.slice(1, 4); track img; let i = $index) {
                <div class="rounded-xl overflow-hidden bg-slate-100 cursor-pointer hover:opacity-80 transition-opacity"
                     (click)="currentImage.set(i + 1)">
                  <img [src]="img" alt="" class="w-full h-full object-cover" />
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Content -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Left: Info -->
            <div class="lg:col-span-2 space-y-8">
              <!-- Title -->
              <div>
                <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-2">
                  {{ vehicle()!.vehicleModel.brand.name }} {{ vehicle()!.vehicleModel.name }}
                </h1>
                <div class="flex flex-wrap items-center gap-4 text-sm">
                  <span class="px-3 py-1 bg-blue-50 text-blue-600 font-semibold rounded-lg">{{ vehicle()!.category.name }}</span>
                  <div class="flex items-center gap-1 text-amber-400">
                    @for (s of [1,2,3,4,5]; track s) {
                      <lucide-icon [img]="StarIcon" [size]="14"></lucide-icon>
                    }
                    <span class="text-slate-500 ml-1">5.0 (12 avis)</span>
                  </div>
                  @if (vehicle()!.vehicleModel.year) {
                    <span class="text-slate-400">{{ vehicle()!.vehicleModel.year }}</span>
                  }
                </div>
              </div>

              <!-- Specs Grid -->
              <div>
                <h2 class="text-lg font-bold text-slate-900 mb-4">Caracteristiques</h2>
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  @for (spec of specs(); track spec.label) {
                    <div class="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                      <div class="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm">
                        <lucide-icon [img]="spec.icon" [size]="20" class="text-blue-500"></lucide-icon>
                      </div>
                      <div>
                        <p class="text-xs text-slate-400 font-semibold">{{ spec.label }}</p>
                        <p class="text-sm font-bold text-slate-800">{{ spec.value }}</p>
                      </div>
                    </div>
                  }
                </div>
              </div>

              <!-- Description -->
              <div>
                <h2 class="text-lg font-bold text-slate-900 mb-4">Description</h2>
                <p class="text-sm text-slate-600 leading-relaxed">
                  Le {{ vehicle()!.vehicleModel.brand.name }} {{ vehicle()!.vehicleModel.name }} est un vehicule {{ vehicle()!.category.name.toLowerCase() }}
                  ideal pour vos deplacements. Avec {{ vehicle()!.vehicleModel.seatCount || 5 }} places et une transmission
                  {{ (vehicle()!.vehicleModel.transmissionType || 'MANUAL') === 'AUTOMATIC' ? 'automatique' : 'manuelle' }},
                  il offre un confort optimal pour tous vos trajets. Kilometrage actuel : {{ vehicle()!.mileage | number:'1.0-0' }} km.
                </p>
              </div>

              <!-- Reviews -->
              <div>
                <h2 class="text-lg font-bold text-slate-900 mb-4">Avis clients</h2>
                <div class="space-y-4">
                  @for (review of reviews; track review.name) {
                    <div class="bg-slate-50 rounded-xl p-5">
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

            <!-- Right: Booking Card (sticky) -->
            <div class="lg:col-span-1">
              <div class="bg-white rounded-2xl border border-slate-200 p-6 sticky top-28 shadow-xl shadow-slate-200/50">
                <div class="mb-6">
                  <span class="text-3xl font-extrabold text-blue-600">{{ vehicle()!.dailyRate }}</span>
                  <span class="text-sm text-slate-400"> MAD / jour</span>
                </div>

                <!-- Dates -->
                <div class="space-y-3 mb-6">
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Date de depart</label>
                    <input type="date" [(ngModel)]="bookingStart" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Date de retour</label>
                    <input type="date" [(ngModel)]="bookingEnd" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-blue-500" />
                  </div>
                </div>

                <!-- Insurance -->
                <div class="mb-6">
                  <label class="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Assurance (optionnel)</label>
                  <select [(ngModel)]="selectedInsuranceId" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-blue-500 appearance-none cursor-pointer">
                    <option value="">Aucune</option>
                    @for (ins of insurances(); track ins.id) {
                      <option [value]="ins.id">{{ ins.name }} (+{{ ins.dailyRate }} MAD/j)</option>
                    }
                  </select>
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
                  Reserver maintenant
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
              <div class="grid grid-cols-3 gap-4 mt-8">
                @for (s of [1,2,3,4,5,6]; track s) { <div class="h-20 fo-skeleton"></div> }
              </div>
            </div>
            <div class="h-96 fo-skeleton"></div>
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
  DoorIcon = DoorOpen; ZapIcon = Zap; GaugeIcon = Gauge; ArrowLeftIcon = ArrowLeft;
  ShieldIcon = Shield; CalendarIcon = CalendarDays; ChevronLeftIcon = ChevronLeft;
  ChevronRightIcon = ChevronRight; InfoIcon = Info;

  vehicle = signal<VehicleDetail | null>(null);
  insurances = signal<InsuranceOption[]>([]);
  loading = signal(true);
  currentImage = signal(0);

  bookingStart = '';
  bookingEnd = '';
  selectedInsuranceId = '';

  galleryImages = [
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80',
    'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80',
    'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=600&q=80',
    'https://images.unsplash.com/photo-1553440569-bcc63803a83d?w=600&q=80'
  ];

  reviews = [
    { name: 'Amine B.', date: '15 mars 2026', text: 'Vehicule en excellent etat, agence ponctuelle. Je recommande vivement !' },
    { name: 'Sara K.', date: '10 mars 2026', text: 'Tres bon rapport qualite-prix. La voiture etait propre et bien entretenue.' },
    { name: 'Karim L.', date: '5 mars 2026', text: 'Processus de reservation simple et rapide. Le vehicule correspondait parfaitement a la description.' }
  ];

  specs = computed(() => {
    const v = this.vehicle();
    if (!v) return [];
    return [
      { icon: Users, label: 'Places', value: `${v.vehicleModel.seatCount || 5} places` },
      { icon: DoorOpen, label: 'Portes', value: `${v.vehicleModel.doorCount || 4} portes` },
      { icon: Settings2, label: 'Transmission', value: (v.vehicleModel.transmissionType || 'MANUAL') === 'AUTOMATIC' ? 'Automatique' : 'Manuelle' },
      { icon: Fuel, label: 'Carburant', value: v.vehicleModel.fuelType || 'Diesel' },
      { icon: Zap, label: 'Puissance', value: `${v.vehicleModel.horsePower || '—'} CV` },
      { icon: Gauge, label: 'Kilometrage', value: `${v.mileage.toLocaleString()} km` }
    ];
  });

  bookingDays = computed(() => {
    if (!this.bookingStart || !this.bookingEnd) return 0;
    const start = new Date(this.bookingStart);
    const end = new Date(this.bookingEnd);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  });

  selectedInsurance = computed(() => {
    if (!this.selectedInsuranceId) return null;
    return this.insurances().find(i => i.id === this.selectedInsuranceId) || null;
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
    this.currentImage.update(i => i > 0 ? i - 1 : this.galleryImages.length - 1);
  }

  nextImage(): void {
    this.currentImage.update(i => i < this.galleryImages.length - 1 ? i + 1 : 0);
  }

  goToBooking(): void {
    const v = this.vehicle();
    if (!v) return;
    this.router.navigate(['/booking'], {
      queryParams: {
        vehicleId: v.id,
        startDate: this.bookingStart,
        endDate: this.bookingEnd,
        insuranceId: this.selectedInsuranceId || undefined
      }
    });
  }
}
