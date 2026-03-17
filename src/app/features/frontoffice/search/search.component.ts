import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { LucideAngularModule, Search, MapPin, CalendarDays, SlidersHorizontal, X, Grid3x3, List, Star, Users, Settings2, Fuel, Heart, ChevronDown } from 'lucide-angular';
import { ApiService } from '../../../core/services/api.service';

interface Vehicle {
  id: string; licensePlate: string; color: string; mileage: number; dailyRate: number; status: string;
  vehicleModel: { id: string; name: string; brand: { id: string; name: string }; seatCount?: number; fuelType?: string; transmissionType?: string };
  category: { id: string; name: string }; createdAt: string;
}
interface Category { id: string; name: string }

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [RouterLink, FormsModule, DecimalPipe, LucideAngularModule],
  template: `
    <div class="pt-20 min-h-screen bg-slate-50">
      <!-- Compact Search Bar -->
      <div class="bg-white border-b border-slate-100 sticky top-16 md:top-20 z-30">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div class="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div class="flex items-center gap-2 flex-1">
              <lucide-icon [img]="MapPinIcon" [size]="18" class="text-blue-500 shrink-0"></lucide-icon>
              <select [(ngModel)]="filterCity" (ngModelChange)="applyFilters()" class="bg-transparent text-sm font-semibold text-slate-800 outline-none appearance-none cursor-pointer">
                <option value="">Toutes les villes</option>
                @for (city of cities; track city) {
                  <option [value]="city">{{ city }}</option>
                }
              </select>
            </div>
            <div class="flex items-center gap-2 flex-1">
              <lucide-icon [img]="CalendarIcon" [size]="18" class="text-blue-500 shrink-0"></lucide-icon>
              <input type="date" [(ngModel)]="filterStartDate" (ngModelChange)="applyFilters()" class="bg-transparent text-sm font-semibold text-slate-800 outline-none flex-1" />
              <span class="text-slate-300 mx-1">→</span>
              <input type="date" [(ngModel)]="filterEndDate" (ngModelChange)="applyFilters()" class="bg-transparent text-sm font-semibold text-slate-800 outline-none flex-1" />
            </div>
            <button (click)="applyFilters()" class="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl shadow-md shadow-blue-500/20 btn-press">
              <lucide-icon [img]="SearchIcon" [size]="16"></lucide-icon>
            </button>
          </div>
          <p class="text-xs text-slate-400 mt-2">{{ filteredVehicles().length }} vehicule(s) disponible(s){{ filterCity ? ' a ' + filterCity : '' }}</p>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="flex gap-8">
          <!-- Sidebar Filters (desktop) -->
          <aside class="hidden lg:block w-72 shrink-0">
            <div class="bg-white rounded-2xl border border-slate-100 p-5 sticky top-36 space-y-6">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-slate-800">Filtres</h3>
                <button (click)="resetFilters()" class="text-xs text-blue-600 hover:text-blue-700 font-semibold">Reinitialiser</button>
              </div>

              <!-- Price Range -->
              <div>
                <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Prix / jour</h4>
                <div class="flex items-center gap-3">
                  <input type="number" [(ngModel)]="filterMinPrice" (ngModelChange)="applyFilters()" placeholder="Min"
                         class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-500" />
                  <span class="text-slate-300">—</span>
                  <input type="number" [(ngModel)]="filterMaxPrice" (ngModelChange)="applyFilters()" placeholder="Max"
                         class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-500" />
                </div>
                <p class="text-[11px] text-slate-400 mt-1">{{ filterMinPrice || 0 }} — {{ filterMaxPrice || '∞' }} MAD/jour</p>
              </div>

              <!-- Category -->
              <div>
                <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Categorie</h4>
                <div class="space-y-2">
                  @for (cat of categories(); track cat.id) {
                    <label class="flex items-center gap-2 cursor-pointer group">
                      <input type="checkbox" [checked]="filterCategories.includes(cat.id)" (change)="toggleCategory(cat.id)"
                             class="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                      <span class="text-sm text-slate-600 group-hover:text-slate-800">{{ cat.name }}</span>
                    </label>
                  }
                </div>
              </div>

              <!-- Transmission -->
              <div>
                <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Transmission</h4>
                <div class="flex gap-2">
                  @for (t of transmissions; track t.value) {
                    <button (click)="filterTransmission = filterTransmission === t.value ? '' : t.value; applyFilters()"
                            class="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200"
                            [class]="filterTransmission === t.value ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'">
                      {{ t.label }}
                    </button>
                  }
                </div>
              </div>

              <!-- Fuel -->
              <div>
                <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Carburant</h4>
                <div class="flex flex-wrap gap-2">
                  @for (f of fuels; track f.value) {
                    <button (click)="toggleFuel(f.value)"
                            class="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200"
                            [class]="filterFuels.includes(f.value) ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'">
                      {{ f.label }}
                    </button>
                  }
                </div>
              </div>
            </div>
          </aside>

          <!-- Mobile filter button -->
          <button (click)="showMobileFilters.set(true)"
                  class="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-6 py-3 bg-slate-900 text-white text-sm font-semibold rounded-full shadow-xl">
            <lucide-icon [img]="SlidersIcon" [size]="16"></lucide-icon>
            Filtres
            @if (activeFilterCount() > 0) {
              <span class="w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center">{{ activeFilterCount() }}</span>
            }
          </button>

          <!-- Results -->
          <div class="flex-1 min-w-0">
            <!-- Sort + View toggle -->
            <div class="flex items-center justify-between mb-6">
              <select [(ngModel)]="sortBy" (ngModelChange)="applyFilters()" class="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 outline-none cursor-pointer">
                <option value="price_asc">Prix croissant</option>
                <option value="price_desc">Prix decroissant</option>
                <option value="newest">Plus recents</option>
              </select>
              <div class="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1">
                <button (click)="viewMode.set('grid')" class="p-2 rounded-lg transition-colors"
                        [class]="viewMode() === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-600'">
                  <lucide-icon [img]="GridIcon" [size]="16"></lucide-icon>
                </button>
                <button (click)="viewMode.set('list')" class="p-2 rounded-lg transition-colors"
                        [class]="viewMode() === 'list' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-600'">
                  <lucide-icon [img]="ListIcon" [size]="16"></lucide-icon>
                </button>
              </div>
            </div>

            <!-- Loading skeletons -->
            @if (loading()) {
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                @for (s of [1,2,3,4]; track s) {
                  <div class="bg-white rounded-2xl overflow-hidden border border-slate-100">
                    <div class="h-48 fo-skeleton"></div>
                    <div class="p-5 space-y-3">
                      <div class="h-5 fo-skeleton w-3/4"></div>
                      <div class="h-4 fo-skeleton w-1/2"></div>
                      <div class="h-10 fo-skeleton w-full mt-4"></div>
                    </div>
                  </div>
                }
              </div>
            } @else if (filteredVehicles().length === 0) {
              <div class="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-20">
                <div class="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                  <lucide-icon [img]="SearchIcon" [size]="28" class="text-slate-300"></lucide-icon>
                </div>
                <p class="text-lg font-semibold text-slate-400">Aucun vehicule trouve</p>
                <p class="text-sm text-slate-300 mt-1">Essayez de modifier vos filtres</p>
              </div>
            } @else {
              <!-- Grid View -->
              @if (viewMode() === 'grid') {
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  @for (v of filteredVehicles(); track v.id; let i = $index) {
                    <div class="fo-card-hover bg-white rounded-2xl border border-slate-100 overflow-hidden"
                         style="animation: fo-fade-in 0.4s ease-out both;" [style.animation-delay]="(i * 60) + 'ms'">
                      <div class="relative h-48 bg-slate-100 overflow-hidden">
                        <img [src]="'https://images.unsplash.com/photo-' + vehicleImages[i % vehicleImages.length] + '?w=600&q=80'" alt=""
                             class="w-full h-full object-cover" loading="lazy" />
                        <div class="absolute top-3 left-3">
                          <span class="px-3 py-1 text-xs font-bold text-white bg-blue-500/90 backdrop-blur-sm rounded-lg">{{ v.category?.name }}</span>
                        </div>
                        <button (click)="toggleFavorite(v.id); $event.stopPropagation()" class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center transition-all hover:bg-white"
                                [class]="favorites().has(v.id) ? 'text-rose-500' : 'text-slate-400'">
                          <lucide-icon [img]="HeartIcon" [size]="16"></lucide-icon>
                        </button>
                      </div>
                      <div class="p-5">
                        <h3 class="text-lg font-bold text-slate-900 mb-1">{{ v.vehicleModel.brand.name }} {{ v.vehicleModel.name }}</h3>
                        <div class="flex items-center gap-1 text-amber-400 mb-3">
                          @for (s of [1,2,3,4,5]; track s) {
                            <lucide-icon [img]="StarIcon" [size]="13"></lucide-icon>
                          }
                          <span class="text-xs text-slate-400 ml-1">5.0</span>
                        </div>
                        <div class="flex items-center gap-4 text-xs text-slate-400 mb-4">
                          <span class="flex items-center gap-1"><lucide-icon [img]="UsersIcon" [size]="14"></lucide-icon> {{ v.vehicleModel.seatCount || 5 }} places</span>
                          <span class="flex items-center gap-1"><lucide-icon [img]="SettingsIcon" [size]="14"></lucide-icon> {{ (v.vehicleModel.transmissionType || 'MANUAL') === 'AUTOMATIC' ? 'Auto' : 'Manuelle' }}</span>
                          <span class="flex items-center gap-1"><lucide-icon [img]="FuelIcon" [size]="14"></lucide-icon> {{ v.vehicleModel.fuelType || 'Diesel' }}</span>
                        </div>
                        <div class="flex items-center justify-between pt-4 border-t border-slate-100">
                          <div>
                            <span class="text-2xl font-extrabold text-blue-600">{{ v.dailyRate }}</span>
                            <span class="text-sm text-slate-400"> MAD/jour</span>
                          </div>
                          <a [routerLink]="['/vehicles', v.id]" class="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-blue-500/40 transition-all btn-press">
                            Reserver
                          </a>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <!-- List View -->
                <div class="space-y-4">
                  @for (v of filteredVehicles(); track v.id; let i = $index) {
                    <div class="fo-card-hover bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col sm:flex-row"
                         style="animation: fo-fade-in 0.4s ease-out both;" [style.animation-delay]="(i * 60) + 'ms'">
                      <div class="relative w-full sm:w-56 h-44 sm:h-auto bg-slate-100 overflow-hidden shrink-0">
                        <img [src]="'https://images.unsplash.com/photo-' + vehicleImages[i % vehicleImages.length] + '?w=400&q=80'" alt=""
                             class="w-full h-full object-cover" loading="lazy" />
                        <div class="absolute top-3 left-3">
                          <span class="px-2 py-0.5 text-[10px] font-bold text-white bg-blue-500/90 backdrop-blur-sm rounded-md">{{ v.category?.name }}</span>
                        </div>
                      </div>
                      <div class="flex-1 p-5 flex flex-col justify-between">
                        <div>
                          <h3 class="text-lg font-bold text-slate-900 mb-1">{{ v.vehicleModel.brand.name }} {{ v.vehicleModel.name }}</h3>
                          <div class="flex items-center gap-4 text-xs text-slate-400 mt-2">
                            <span class="flex items-center gap-1"><lucide-icon [img]="UsersIcon" [size]="14"></lucide-icon> {{ v.vehicleModel.seatCount || 5 }} places</span>
                            <span class="flex items-center gap-1"><lucide-icon [img]="SettingsIcon" [size]="14"></lucide-icon> {{ (v.vehicleModel.transmissionType || 'MANUAL') === 'AUTOMATIC' ? 'Auto' : 'Manuelle' }}</span>
                            <span class="flex items-center gap-1"><lucide-icon [img]="FuelIcon" [size]="14"></lucide-icon> {{ v.vehicleModel.fuelType || 'Diesel' }}</span>
                            <span>{{ v.mileage | number:'1.0-0' }} km</span>
                          </div>
                        </div>
                        <div class="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                          <div>
                            <span class="text-2xl font-extrabold text-blue-600">{{ v.dailyRate }}</span>
                            <span class="text-sm text-slate-400"> MAD/jour</span>
                          </div>
                          <a [routerLink]="['/vehicles', v.id]" class="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl shadow-md shadow-blue-500/20 btn-press">
                            Reserver
                          </a>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              }
            }
          </div>
        </div>
      </div>

      <!-- Mobile Filters Drawer -->
      @if (showMobileFilters()) {
        <div class="fixed inset-0 z-50 lg:hidden">
          <div class="absolute inset-0 bg-black/40" (click)="showMobileFilters.set(false)"></div>
          <div class="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[80vh] overflow-y-auto p-6 space-y-6"
               style="animation: fo-fade-in 0.2s ease-out both;">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-bold text-slate-800">Filtres</h3>
              <button (click)="showMobileFilters.set(false)" class="p-2 rounded-lg text-slate-400 hover:bg-slate-100">
                <lucide-icon [img]="XIcon" [size]="20"></lucide-icon>
              </button>
            </div>
            <!-- Same filters as sidebar -->
            <div>
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Prix / jour (MAD)</h4>
              <div class="flex items-center gap-3">
                <input type="number" [(ngModel)]="filterMinPrice" placeholder="Min" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" />
                <span class="text-slate-300">—</span>
                <input type="number" [(ngModel)]="filterMaxPrice" placeholder="Max" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" />
              </div>
            </div>
            <div>
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Categorie</h4>
              <div class="space-y-2">
                @for (cat of categories(); track cat.id) {
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" [checked]="filterCategories.includes(cat.id)" (change)="toggleCategory(cat.id)"
                           class="w-4 h-4 rounded border-slate-300 text-blue-600" />
                    <span class="text-sm text-slate-600">{{ cat.name }}</span>
                  </label>
                }
              </div>
            </div>
            <button (click)="applyFilters(); showMobileFilters.set(false)"
                    class="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold rounded-xl">
              Appliquer
            </button>
          </div>
        </div>
      }
    </div>
  `
})
export class SearchComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(ApiService);

  SearchIcon = Search; MapPinIcon = MapPin; CalendarIcon = CalendarDays; SlidersIcon = SlidersHorizontal;
  XIcon = X; GridIcon = Grid3x3; ListIcon = List; StarIcon = Star; UsersIcon = Users;
  SettingsIcon = Settings2; FuelIcon = Fuel; HeartIcon = Heart; ChevronDownIcon = ChevronDown;

  cities = ['Casablanca', 'Rabat', 'Marrakech', 'Tanger', 'Agadir', 'Fes', 'Meknes', 'Oujda'];
  transmissions = [{ value: 'MANUAL', label: 'Manuelle' }, { value: 'AUTOMATIC', label: 'Auto' }];
  fuels = [{ value: 'DIESEL', label: 'Diesel' }, { value: 'GASOLINE', label: 'Essence' }, { value: 'ELECTRIC', label: 'Electrique' }, { value: 'HYBRID', label: 'Hybride' }];

  allVehicles = signal<Vehicle[]>([]);
  filteredVehicles = signal<Vehicle[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  viewMode = signal<'grid' | 'list'>('grid');
  showMobileFilters = signal(false);
  favorites = signal<Set<string>>(new Set());

  filterCity = '';
  filterStartDate = '';
  filterEndDate = '';
  filterMinPrice: number | null = null;
  filterMaxPrice: number | null = null;
  filterCategories: string[] = [];
  filterTransmission = '';
  filterFuels: string[] = [];
  sortBy = 'price_asc';

  vehicleImages = [
    '1494976388531-d1058494cdd8', '1502877338535-766e1452684a', '1553440569-bcc63803a83d',
    '1542362567-b07e54358753', '1549317661-bd12d8a1dbe6', '1580273916550-e323be2ae537',
    '1503376780353-7e6692767b70', '1489824904134-891ab64532f1'
  ];

  activeFilterCount = computed(() => {
    let count = 0;
    if (this.filterMinPrice) count++;
    if (this.filterMaxPrice) count++;
    if (this.filterCategories.length) count++;
    if (this.filterTransmission) count++;
    if (this.filterFuels.length) count++;
    return count;
  });

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.filterCity = params['city'] || '';
      this.filterStartDate = params['startDate'] || '';
      this.filterEndDate = params['endDate'] || '';
    });
    this.loadData();
  }

  private loadData(): void {
    this.loading.set(true);
    this.api.getPage<Vehicle>('/public/vehicles', 0, 100).subscribe({
      next: res => { this.allVehicles.set(res.content); this.applyFilters(); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
    this.api.getPage<Category>('/public/categories', 0, 50).subscribe({
      next: res => this.categories.set(res.content),
      error: () => {}
    });
  }

  applyFilters(): void {
    let result = [...this.allVehicles()];

    if (this.filterMinPrice) result = result.filter(v => v.dailyRate >= this.filterMinPrice!);
    if (this.filterMaxPrice) result = result.filter(v => v.dailyRate <= this.filterMaxPrice!);
    if (this.filterCategories.length) result = result.filter(v => this.filterCategories.includes(v.category?.id));
    if (this.filterTransmission) result = result.filter(v => (v.vehicleModel.transmissionType || 'MANUAL') === this.filterTransmission);
    if (this.filterFuels.length) result = result.filter(v => this.filterFuels.includes(v.vehicleModel.fuelType || 'DIESEL'));

    // Sort
    if (this.sortBy === 'price_asc') result.sort((a, b) => a.dailyRate - b.dailyRate);
    else if (this.sortBy === 'price_desc') result.sort((a, b) => b.dailyRate - a.dailyRate);
    else if (this.sortBy === 'newest') result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    this.filteredVehicles.set(result);
  }

  toggleCategory(id: string): void {
    const idx = this.filterCategories.indexOf(id);
    if (idx >= 0) this.filterCategories.splice(idx, 1);
    else this.filterCategories.push(id);
    this.applyFilters();
  }

  toggleFuel(value: string): void {
    const idx = this.filterFuels.indexOf(value);
    if (idx >= 0) this.filterFuels.splice(idx, 1);
    else this.filterFuels.push(value);
    this.applyFilters();
  }

  toggleFavorite(id: string): void {
    const fav = new Set(this.favorites());
    if (fav.has(id)) fav.delete(id);
    else fav.add(id);
    this.favorites.set(fav);
  }

  resetFilters(): void {
    this.filterMinPrice = null;
    this.filterMaxPrice = null;
    this.filterCategories = [];
    this.filterTransmission = '';
    this.filterFuels = [];
    this.applyFilters();
  }
}
