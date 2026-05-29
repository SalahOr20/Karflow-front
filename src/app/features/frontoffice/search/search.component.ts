import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { LucideAngularModule, Search, MapPin, CalendarDays, SlidersHorizontal, X, Grid3x3, List, Star, Users, Settings2, Fuel, Heart, ChevronDown, Building2, Gauge, Car } from 'lucide-angular';
import { ApiService } from '../../../core/services/api.service';
import { debounceTime, distinctUntilChanged, switchMap, of, catchError } from 'rxjs';

interface Vehicle {
  id: string; brandName: string; modelName: string; categoryName: string;
  seatCount: number; doorCount: number; fuelType: string; transmissionType: string;
  horsePower: number; year: number; dailyRate: number; totalPrice: number;
  agencyName: string; agencyLogoUrl: string; photoUrl: string;
  partnerBadge?: boolean;
}
interface Category { id: string; name: string }
interface CityResult { id: string; name: string }

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, DecimalPipe, LucideAngularModule],
  template: `
    <div class="pt-20 min-h-screen bg-slate-50">
      <!-- Search Bar — Turo pill style -->
      <div class="bg-white border-b border-gray-100 sticky top-16 md:top-20 z-30 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div class="flex flex-col md:flex-row items-stretch md:items-center gap-2">
            <!-- City -->
            <div class="flex items-center gap-2 flex-1 relative bg-gray-50 border border-gray-200 rounded-full px-4 py-2.5 focus-within:border-gray-900 focus-within:ring-2 focus-within:ring-gray-900/10 transition-all">
              <lucide-icon [img]="MapPinIcon" [size]="16" class="text-gray-400 shrink-0"></lucide-icon>
              <input type="text" [formControl]="citySearchCtrl"
                     placeholder="Toutes les villes"
                     autocomplete="off"
                     (focus)="showCityDropdown.set(true)"
                     class="bg-transparent text-sm font-semibold text-gray-800 outline-none flex-1 min-w-0" />
              @if (showCityDropdown() && citySuggestions().length > 0) {
                <div class="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 max-h-60 overflow-y-auto py-1">
                  @for (city of citySuggestions(); track city.id) {
                    <button (mousedown)="selectCity(city)" class="w-full px-4 py-2.5 text-left text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                      <lucide-icon [img]="MapPinIcon" [size]="13" class="text-gray-300 shrink-0"></lucide-icon>
                      {{ city.name }}
                    </button>
                  }
                </div>
              }
            </div>

            <!-- Dates -->
            <div class="flex items-center gap-2 flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2.5 focus-within:border-gray-900 focus-within:ring-2 focus-within:ring-gray-900/10 transition-all">
              <lucide-icon [img]="CalendarIcon" [size]="16" class="text-gray-400 shrink-0"></lucide-icon>
              <input type="date" [formControl]="filterStartDateCtrl" class="bg-transparent text-sm font-semibold text-gray-800 outline-none flex-1 min-w-0" />
              <span class="text-gray-300 text-sm">→</span>
              <input type="date" [formControl]="filterEndDateCtrl" class="bg-transparent text-sm font-semibold text-gray-800 outline-none flex-1 min-w-0" />
            </div>

            <!-- Search button -->
            <button (click)="searchFromBar()" class="shrink-0 px-6 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-full hover:bg-gray-800 transition-colors flex items-center gap-2">
              <lucide-icon [img]="SearchIcon" [size]="16"></lucide-icon>
              Rechercher
            </button>
          </div>
          <p class="text-xs text-gray-400 mt-2 px-2">{{ totalElements() }} véhicule(s) disponible(s){{ selectedCityName() ? ' à ' + selectedCityName() : '' }}</p>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="flex gap-8">
          <!-- Sidebar Filters (desktop) -->
          <aside class="hidden lg:block w-64 shrink-0">
            <div class="bg-white rounded-2xl border border-gray-100 p-5 sticky top-36 space-y-5 shadow-sm">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-gray-900">Filtres</h3>
                <button (click)="resetFilters()" class="text-xs text-gray-500 hover:text-gray-900 font-semibold underline underline-offset-2">Réinitialiser</button>
              </div>

              <!-- Price Range -->
              <div>
                <h4 class="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3">Prix / jour</h4>
                <div class="flex items-center gap-2">
                  <input type="number" [formControl]="filterMinPriceCtrl" placeholder="Min"
                         class="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 transition-all" />
                  <span class="text-gray-300 shrink-0">–</span>
                  <input type="number" [formControl]="filterMaxPriceCtrl" placeholder="Max"
                         class="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 transition-all" />
                </div>
                <p class="text-[11px] text-gray-400 mt-1.5">{{ filterMinPriceCtrl.value || 0 }} – {{ filterMaxPriceCtrl.value || '∞' }} MAD/jour</p>
              </div>

              <!-- Category -->
              <div>
                <h4 class="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3">Catégorie</h4>
                <div class="space-y-2">
                  @for (cat of categories(); track cat.id) {
                    <label class="flex items-center gap-2.5 cursor-pointer group">
                      <input type="checkbox" [checked]="filterCategories.includes(cat.id)" (change)="toggleCategory(cat.id)"
                             class="w-4 h-4 rounded border-gray-300 accent-gray-900 focus:ring-gray-900" />
                      <span class="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{{ cat.name }}</span>
                    </label>
                  }
                </div>
              </div>

              <!-- Transmission -->
              <div>
                <h4 class="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3">Transmission</h4>
                <div class="flex gap-2 flex-wrap">
                  @for (t of transmissions; track t.value) {
                    <button (click)="filterTransmission = filterTransmission === t.value ? '' : t.value; fetchVehicles()"
                            class="filter-pill" [class.active]="filterTransmission === t.value">
                      {{ t.label }}
                    </button>
                  }
                </div>
              </div>

              <!-- Fuel -->
              <div>
                <h4 class="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3">Carburant</h4>
                <div class="flex flex-wrap gap-2">
                  @for (f of fuels; track f.value) {
                    <button (click)="toggleFuel(f.value)"
                            class="filter-pill" [class.active]="filterFuels.includes(f.value)">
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
            <div class="flex items-center justify-between mb-5">
              <select [formControl]="sortByCtrl" class="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm font-semibold text-gray-700 outline-none cursor-pointer focus:border-gray-900 transition-all">
                <option value="price_asc">Prix croissant</option>
                <option value="price_desc">Prix décroissant</option>
                <option value="newest">Plus récents</option>
              </select>
              <div class="flex items-center gap-1 bg-white border border-gray-200 rounded-full p-1">
                <button (click)="viewMode.set('grid')" class="p-2 rounded-full transition-colors"
                        [class]="viewMode() === 'grid' ? 'bg-gray-900 text-white' : 'text-gray-400 hover:text-gray-700'">
                  <lucide-icon [img]="GridIcon" [size]="15"></lucide-icon>
                </button>
                <button (click)="viewMode.set('list')" class="p-2 rounded-full transition-colors"
                        [class]="viewMode() === 'list' ? 'bg-gray-900 text-white' : 'text-gray-400 hover:text-gray-700'">
                  <lucide-icon [img]="ListIcon" [size]="15"></lucide-icon>
                </button>
              </div>
            </div>

            <!-- Loading skeletons -->
            @if (loading()) {
              <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                @for (s of [1,2,3,4,5,6]; track s) {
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
            } @else if (vehicles().length === 0) {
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
                <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  @for (v of vehicles(); track v.id; let i = $index) {
                    <div class="group bg-white rounded-3xl overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.06)] fo-card-hover cursor-pointer"
                         style="animation: fo-fade-in 0.4s cubic-bezier(0.22,1,0.36,1) both;" [style.animation-delay]="(i * 55) + 'ms'">

                      <!-- Photo — tall aspect ratio like Turo -->
                      <div class="relative overflow-hidden" style="aspect-ratio:16/10;">
                        @if (v.photoUrl) {
                          <img [src]="v.photoUrl" [alt]="v.brandName + ' ' + v.modelName"
                               class="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out" loading="lazy" />
                        } @else {
                          <div class="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                            <lucide-icon [img]="CarIcon" [size]="52" class="text-gray-300"></lucide-icon>
                          </div>
                        }
                        <!-- Overlay gradient -->
                        <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>

                        <!-- Top badges -->
                        <div class="absolute top-3 left-3 flex items-center gap-2">
                          @if (v.partnerBadge) {
                            <span class="px-2.5 py-1 text-[10px] font-bold text-white bg-black/70 backdrop-blur-sm rounded-full tracking-wide uppercase">
                              &#9733; Partenaire
                            </span>
                          }
                        </div>

                        <!-- Favorite button -->
                        <button (click)="toggleFavorite(v.id); $event.stopPropagation()"
                                class="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 backdrop-blur-sm"
                                [class]="favorites().has(v.id) ? 'bg-rose-500 text-white' : 'bg-white/80 text-gray-500 hover:bg-white'">
                          <lucide-icon [img]="HeartIcon" [size]="15"></lucide-icon>
                        </button>

                        <!-- Price overlay at bottom -->
                        <div class="absolute bottom-3 left-3">
                          <span class="text-white font-extrabold text-xl leading-none drop-shadow-sm">{{ v.dailyRate }} <span class="text-sm font-medium opacity-80">MAD/j</span></span>
                          @if (v.totalPrice && v.totalPrice !== v.dailyRate) {
                            <p class="text-white/70 text-[10px] mt-0.5">Total : {{ v.totalPrice | number:'1.0-0' }} MAD</p>
                          }
                        </div>
                      </div>

                      <!-- Card body -->
                      <div class="p-4">
                        <!-- Name + year -->
                        <div class="flex items-start justify-between mb-1">
                          <h3 class="text-[15px] font-bold text-gray-900 leading-snug">{{ v.brandName }} {{ v.modelName }}</h3>
                          <span class="text-xs text-gray-400 shrink-0 ml-2 mt-0.5">{{ v.year }}</span>
                        </div>

                        <!-- Agency -->
                        <div class="flex items-center gap-1 text-xs text-gray-400 mb-3">
                          <lucide-icon [img]="Building2Icon" [size]="12"></lucide-icon>
                          <span class="truncate">{{ v.agencyName }}</span>
                        </div>

                        <!-- Specs chips -->
                        <div class="flex items-center gap-1.5 flex-wrap mb-3">
                          <span class="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 text-[11px] font-semibold rounded-full">
                            <lucide-icon [img]="UsersIcon" [size]="11"></lucide-icon>{{ v.seatCount || 5 }} pl.
                          </span>
                          <span class="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 text-[11px] font-semibold rounded-full">
                            <lucide-icon [img]="SettingsIcon" [size]="11"></lucide-icon>{{ getTransmissionLabel(v.transmissionType) }}
                          </span>
                          <span class="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 text-[11px] font-semibold rounded-full">
                            <lucide-icon [img]="FuelIcon" [size]="11"></lucide-icon>{{ getFuelLabel(v.fuelType) }}
                          </span>
                          @if (v.horsePower) {
                            <span class="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 text-[11px] font-semibold rounded-full">
                              <lucide-icon [img]="GaugeIcon" [size]="11"></lucide-icon>{{ v.horsePower }} CV
                            </span>
                          }
                        </div>

                        <!-- CTA -->
                        <a [routerLink]="['/vehicles', v.id]"
                           class="block w-full text-center py-2.5 text-sm font-bold text-white bg-gray-900 rounded-full hover:bg-gray-800 transition-colors duration-200">
                          Réserver
                        </a>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <!-- List View -->
                <div class="space-y-3">
                  @for (v of vehicles(); track v.id; let i = $index) {
                    <div class="group bg-white rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.06)] flex flex-col sm:flex-row fo-card-hover"
                         style="animation: fo-fade-in 0.4s ease-out both;" [style.animation-delay]="(i * 55) + 'ms'">

                      <!-- Photo -->
                      <div class="relative w-full sm:w-56 shrink-0 overflow-hidden" style="min-height:160px;">
                        @if (v.photoUrl) {
                          <img [src]="v.photoUrl" [alt]="v.brandName + ' ' + v.modelName"
                               class="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500" loading="lazy" style="position:absolute;inset:0;" />
                        } @else {
                          <div class="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center" style="position:absolute;inset:0;">
                            <lucide-icon [img]="CarIcon" [size]="40" class="text-gray-300"></lucide-icon>
                          </div>
                        }
                        <div class="absolute inset-0 bg-gradient-to-r from-transparent to-black/10"></div>
                        <button (click)="toggleFavorite(v.id); $event.stopPropagation()"
                                class="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-all"
                                [class]="favorites().has(v.id) ? 'bg-rose-500 text-white' : 'bg-white/80 text-gray-400 hover:bg-white'">
                          <lucide-icon [img]="HeartIcon" [size]="14"></lucide-icon>
                        </button>
                      </div>

                      <!-- Body -->
                      <div class="flex-1 p-5 flex flex-col justify-between">
                        <div>
                          <div class="flex items-start justify-between mb-1">
                            <h3 class="text-base font-bold text-gray-900">{{ v.brandName }} {{ v.modelName }}</h3>
                            <span class="text-xs text-gray-400 ml-2 shrink-0">{{ v.year }}</span>
                          </div>
                          <div class="flex items-center gap-1 text-xs text-gray-400 mb-3">
                            <lucide-icon [img]="Building2Icon" [size]="12"></lucide-icon>
                            <span>{{ v.agencyName }}</span>
                          </div>
                          <div class="flex items-center gap-1.5 flex-wrap">
                            <span class="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 text-[11px] font-semibold rounded-full">
                              <lucide-icon [img]="UsersIcon" [size]="11"></lucide-icon>{{ v.seatCount || 5 }} places
                            </span>
                            <span class="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 text-[11px] font-semibold rounded-full">
                              <lucide-icon [img]="SettingsIcon" [size]="11"></lucide-icon>{{ getTransmissionLabel(v.transmissionType) }}
                            </span>
                            <span class="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 text-[11px] font-semibold rounded-full">
                              <lucide-icon [img]="FuelIcon" [size]="11"></lucide-icon>{{ getFuelLabel(v.fuelType) }}
                            </span>
                            @if (v.horsePower) {
                              <span class="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-600 text-[11px] font-semibold rounded-full">
                                <lucide-icon [img]="GaugeIcon" [size]="11"></lucide-icon>{{ v.horsePower }} CV
                              </span>
                            }
                          </div>
                        </div>
                        <div class="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                          <div>
                            <span class="text-2xl font-extrabold text-gray-900">{{ v.dailyRate }}</span>
                            <span class="text-sm text-gray-400"> MAD/jour</span>
                            @if (v.totalPrice && v.totalPrice !== v.dailyRate) {
                              <p class="text-[11px] text-gray-400 mt-0.5">Total : {{ v.totalPrice | number:'1.0-0' }} MAD</p>
                            }
                          </div>
                          <a [routerLink]="['/vehicles', v.id]" class="px-6 py-2.5 text-sm font-bold text-white bg-gray-900 rounded-full hover:bg-gray-800 transition-colors">
                            Réserver
                          </a>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              }

              <!-- Pagination -->
              @if (totalPages() > 1) {
                <div class="flex items-center justify-center gap-2 mt-8">
                  <button (click)="goToPage(currentPage() - 1)" [disabled]="currentPage() === 0"
                          class="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">
                    Precedent
                  </button>
                  <span class="text-sm text-slate-500">Page {{ currentPage() + 1 }} / {{ totalPages() }}</span>
                  <button (click)="goToPage(currentPage() + 1)" [disabled]="currentPage() >= totalPages() - 1"
                          class="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">
                    Suivant
                  </button>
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
            <div>
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Prix / jour (MAD)</h4>
              <div class="flex items-center gap-3">
                <input type="number" [formControl]="filterMinPriceCtrl" placeholder="Min" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" />
                <span class="text-slate-300">—</span>
                <input type="number" [formControl]="filterMaxPriceCtrl" placeholder="Max" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none" />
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
            <button (click)="fetchVehicles(); showMobileFilters.set(false)"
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
  Building2Icon = Building2; GaugeIcon = Gauge; CarIcon = Car;

  transmissions = [{ value: 'MANUAL', label: 'Manuelle' }, { value: 'AUTOMATIC', label: 'Auto' }];
  fuels = [{ value: 'DIESEL', label: 'Diesel' }, { value: 'GASOLINE', label: 'Essence' }, { value: 'ELECTRIC', label: 'Electrique' }, { value: 'HYBRID', label: 'Hybride' }];

  citySearchCtrl = new FormControl('');
  filterStartDateCtrl = new FormControl('');
  filterEndDateCtrl = new FormControl('');
  filterMinPriceCtrl = new FormControl<number | null>(null);
  filterMaxPriceCtrl = new FormControl<number | null>(null);
  sortByCtrl = new FormControl('price_asc');

  citySuggestions = signal<CityResult[]>([]);
  showCityDropdown = signal(false);
  selectedCity = signal<CityResult | null>(null);
  selectedCityName = signal('');

  vehicles = signal<Vehicle[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  viewMode = signal<'grid' | 'list'>('grid');
  showMobileFilters = signal(false);
  favorites = signal<Set<string>>(new Set());

  currentPage = signal(0);
  totalElements = signal(0);
  totalPages = signal(0);
  pageSize = 20;

  filterCategories: string[] = [];
  filterTransmission = '';
  filterFuels: string[] = [];

  activeFilterCount = computed(() => {
    let count = 0;
    if (this.filterMinPriceCtrl.value) count++;
    if (this.filterMaxPriceCtrl.value) count++;
    if (this.filterCategories.length) count++;
    if (this.filterTransmission) count++;
    if (this.filterFuels.length) count++;
    return count;
  });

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

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['cityId']) {
        this.selectedCity.set({ id: params['cityId'], name: params['city'] || '' });
        this.selectedCityName.set(params['city'] || '');
        if (!params['city']) {
          this.api.get<any>(`/public/cities/${params['cityId']}`).pipe(
            catchError(() => of(null))
          ).subscribe(city => {
            if (city) {
              this.selectedCity.set(city);
              this.selectedCityName.set(city.name);
              this.citySearchCtrl.setValue(city.name, { emitEvent: false });
            }
          });
        } else {
          this.citySearchCtrl.setValue(params['city'], { emitEvent: false });
        }
      } else if (params['city']) {
        this.citySearchCtrl.setValue(params['city'], { emitEvent: false });
        this.selectedCityName.set(params['city']);
      }
      if (params['from']) this.filterStartDateCtrl.setValue(params['from'], { emitEvent: false });
      if (params['to']) this.filterEndDateCtrl.setValue(params['to'], { emitEvent: false });
      if (params['startDate']) this.filterStartDateCtrl.setValue(params['startDate'], { emitEvent: false });
      if (params['endDate']) this.filterEndDateCtrl.setValue(params['endDate'], { emitEvent: false });
    });

    this.setupCityAutocomplete();
    this.setupFilterListeners();
    this.loadCategories();
    this.fetchVehicles();
  }

  private setupCityAutocomplete(): void {
    this.citySearchCtrl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => {
        if (!query || query.length < 1) {
          this.selectedCity.set(null);
          this.selectedCityName.set('');
          return of([]);
        }
        this.selectedCity.set(null);
        return this.api.get<any>('/public/cities', { q: query }).pipe(
          catchError(() => of([]))
        );
      })
    ).subscribe(results => {
      const cities = Array.isArray(results) ? results : (results?.content || []);
      this.citySuggestions.set(cities);
      this.showCityDropdown.set(cities.length > 0);
    });
  }

  private setupFilterListeners(): void {
    this.filterMinPriceCtrl.valueChanges.pipe(debounceTime(500)).subscribe(() => this.fetchVehicles());
    this.filterMaxPriceCtrl.valueChanges.pipe(debounceTime(500)).subscribe(() => this.fetchVehicles());
    this.sortByCtrl.valueChanges.subscribe(() => this.fetchVehicles());
  }

  selectCity(city: CityResult): void {
    this.selectedCity.set(city);
    this.selectedCityName.set(city.name);
    this.citySearchCtrl.setValue(city.name, { emitEvent: false });
    this.showCityDropdown.set(false);
    this.fetchVehicles();
  }

  searchFromBar(): void {
    this.currentPage.set(0);
    this.fetchVehicles();
    this.updateUrl();
  }

  private updateUrl(): void {
    const params: any = {};
    const city = this.selectedCity();
    if (city) {
      params.cityId = city.id;
      params.city = city.name;
    }
    if (this.filterStartDateCtrl.value) params.from = this.filterStartDateCtrl.value;
    if (this.filterEndDateCtrl.value) params.to = this.filterEndDateCtrl.value;
    this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge', replaceUrl: true });
  }

  fetchVehicles(): void {
    this.loading.set(true);

    const params: Record<string, any> = {
      page: this.currentPage(),
      size: this.pageSize
    };

    const city = this.selectedCity();
    if (city) params['cityId'] = city.id;
    if (this.filterStartDateCtrl.value) params['from'] = this.filterStartDateCtrl.value;
    if (this.filterEndDateCtrl.value) params['to'] = this.filterEndDateCtrl.value;
    if (this.filterMinPriceCtrl.value) params['minPrice'] = this.filterMinPriceCtrl.value;
    if (this.filterMaxPriceCtrl.value) params['maxPrice'] = this.filterMaxPriceCtrl.value;
    if (this.filterCategories.length) params['categoryId'] = this.filterCategories.join(',');
    if (this.filterTransmission) params['transmissionType'] = this.filterTransmission;
    if (this.filterFuels.length) params['fuelType'] = this.filterFuels.join(',');

    const sort = this.sortByCtrl.value;
    if (sort === 'price_asc') params['sort'] = 'dailyRate,asc';
    else if (sort === 'price_desc') params['sort'] = 'dailyRate,desc';
    else if (sort === 'newest') params['sort'] = 'createdAt,desc';

    this.api.get<any>('/public/search', params).pipe(
      catchError(() => {
        return this.api.getPage<Vehicle>('/public/vehicles', params['page'], params['size'], params);
      })
    ).subscribe({
      next: (res: any) => {
        const content = res?.content || res || [];
        const vehicles = Array.isArray(content) ? content : [];
        this.vehicles.set(vehicles);
        this.totalElements.set(res?.totalElements ?? vehicles.length);
        this.totalPages.set(res?.totalPages ?? 1);
        this.loading.set(false);
      },
      error: () => {
        this.vehicles.set([]);
        this.loading.set(false);
      }
    });
  }

  private loadCategories(): void {
    this.api.getPage<Category>('/public/categories', 0, 50).subscribe({
      next: res => this.categories.set(res.content),
      error: () => {}
    });
  }

  goToPage(page: number): void {
    if (page < 0 || page >= this.totalPages()) return;
    this.currentPage.set(page);
    this.fetchVehicles();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleCategory(id: string): void {
    const idx = this.filterCategories.indexOf(id);
    if (idx >= 0) this.filterCategories.splice(idx, 1);
    else this.filterCategories.push(id);
    this.currentPage.set(0);
    this.fetchVehicles();
  }

  toggleFuel(value: string): void {
    const idx = this.filterFuels.indexOf(value);
    if (idx >= 0) this.filterFuels.splice(idx, 1);
    else this.filterFuels.push(value);
    this.currentPage.set(0);
    this.fetchVehicles();
  }

  toggleFavorite(id: string): void {
    const fav = new Set(this.favorites());
    if (fav.has(id)) fav.delete(id);
    else fav.add(id);
    this.favorites.set(fav);
  }

  resetFilters(): void {
    this.filterMinPriceCtrl.setValue(null, { emitEvent: false });
    this.filterMaxPriceCtrl.setValue(null, { emitEvent: false });
    this.filterCategories = [];
    this.filterTransmission = '';
    this.filterFuels = [];
    this.currentPage.set(0);
    this.fetchVehicles();
  }
}
