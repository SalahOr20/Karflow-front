import { Component, OnInit, inject, signal, AfterViewInit, ElementRef, HostListener } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { LucideAngularModule, Search, MapPin, CalendarDays, Car, CalendarCheck, ShieldCheck, Star, ArrowRight, ChevronLeft, ChevronRight, Users, Fuel, Settings2 } from 'lucide-angular';
import { ApiService } from '../../../core/services/api.service';
import { debounceTime, distinctUntilChanged, switchMap, of, catchError } from 'rxjs';

interface CityResult { id: string; name: string }

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, LucideAngularModule],
  template: `
    <!-- ═══════ HERO ═══════ -->
    <section class="relative min-h-screen flex items-center justify-center overflow-hidden">
      <!-- BG Image -->
      <div class="absolute inset-0">
        <img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1920&q=80" alt="" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20"></div>
      </div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20">
        <!-- Badge -->
        <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-sm font-medium mb-8"
             style="animation: fo-fade-in 0.5s ease-out both;">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          {{ vehicleCount() }}+ véhicules disponibles
        </div>

        <!-- Title -->
        <h1 class="text-4xl sm:text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
          <span class="fo-hero-word" style="animation-delay: 0ms">Louez</span>
          <span class="fo-hero-word" style="animation-delay: 100ms">la</span>
          <span class="fo-hero-word" style="animation-delay: 200ms">voiture</span>
          <span class="fo-hero-word" style="animation-delay: 300ms">idéale,</span>
          <br class="hidden sm:block" />
          <span class="fo-hero-word" style="animation-delay: 400ms">partout</span>
          <span class="fo-hero-word" style="animation-delay: 500ms">au</span>
          <span class="fo-hero-word" style="animation-delay: 600ms; background: linear-gradient(135deg, #60A5FA, #818CF8); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">Maroc</span>
        </h1>

        <p class="text-lg sm:text-xl text-white/70 max-w-2xl mx-auto mb-10"
           style="animation: fo-fade-in 0.6s ease-out 0.7s both;">
          Comparez les agences, reservez en ligne, partez serein.
        </p>

        <!-- Search Bar -->
        <div class="fo-float max-w-4xl mx-auto" style="animation: fo-fade-in 0.6s ease-out 0.9s both;">
          <div class="bg-white rounded-2xl shadow-2xl p-2 flex flex-col md:flex-row items-stretch gap-2">
            <!-- City Autocomplete -->
            <div class="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors relative">
              <lucide-icon [img]="MapPinIcon" [size]="20" class="text-blue-500 shrink-0"></lucide-icon>
              <div class="text-left flex-1">
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Ville</p>
                <input type="text" [formControl]="citySearchCtrl"
                       placeholder="Toutes les villes"
                       autocomplete="off"
                       (focus)="showCityDropdown.set(true)"
                       class="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none" />
              </div>
              <!-- Dropdown -->
              @if (showCityDropdown() && citySuggestions().length > 0) {
                <div class="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-slate-100 z-50 max-h-60 overflow-y-auto">
                  @for (city of citySuggestions(); track city.id) {
                    <button (mousedown)="selectCity(city)" class="w-full px-4 py-3 text-left text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center gap-2">
                      <lucide-icon [img]="MapPinIcon" [size]="14" class="text-slate-300"></lucide-icon>
                      {{ city.name }}
                    </button>
                  }
                </div>
              }
            </div>
            <div class="hidden md:block w-px bg-slate-200 my-2"></div>
            <!-- Start Date -->
            <div class="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors">
              <lucide-icon [img]="CalendarIcon" [size]="20" class="text-blue-500 shrink-0"></lucide-icon>
              <div class="text-left flex-1">
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Depart</p>
                <input type="date" [formControl]="startDateCtrl" class="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none" />
              </div>
            </div>
            <div class="hidden md:block w-px bg-slate-200 my-2"></div>
            <!-- End Date -->
            <div class="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors">
              <lucide-icon [img]="CalendarIcon" [size]="20" class="text-blue-500 shrink-0"></lucide-icon>
              <div class="text-left flex-1">
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Retour</p>
                <input type="date" [formControl]="endDateCtrl" class="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none" />
              </div>
            </div>
            <!-- Search Button -->
            <button (click)="doSearch()"
                    class="flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all duration-200 btn-press whitespace-nowrap">
              <lucide-icon [img]="SearchIcon" [size]="18"></lucide-icon>
              Rechercher
            </button>
          </div>
        </div>

        <!-- Stats -->
        <div class="flex flex-wrap items-center justify-center gap-8 mt-12 text-white/60 text-sm"
             style="animation: fo-fade-in 0.6s ease-out 1.1s both;">
          <div class="flex items-center gap-2">
            <span class="text-2xl font-extrabold text-white">500+</span> vehicules
          </div>
          <div class="w-1 h-1 rounded-full bg-white/30"></div>
          <div class="flex items-center gap-2">
            <span class="text-2xl font-extrabold text-white">20+</span> agences
          </div>
          <div class="w-1 h-1 rounded-full bg-white/30"></div>
          <div class="flex items-center gap-2">
            <span class="text-2xl font-extrabold text-white">12</span> villes
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════ HOW IT WORKS ═══════ -->
    <section class="py-24 bg-slate-50" id="how-it-works">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16 fo-reveal" [class.visible]="sectionsVisible()['how']">
          <p class="text-sm font-bold uppercase tracking-wider text-blue-600 mb-3">Simple & rapide</p>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900">Comment ca marche</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          @for (step of steps; track step.num; let i = $index) {
            <div class="relative text-center fo-reveal" [class.visible]="sectionsVisible()['how']"
                 [style.transition-delay]="(i * 150) + 'ms'">
              <div class="absolute -top-4 left-1/2 -translate-x-1/2 text-[80px] font-extrabold text-slate-100 select-none leading-none">
                {{ step.num }}
              </div>
              <div class="relative">
                <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/25">
                  <lucide-icon [img]="step.icon" [size]="28" class="text-white"></lucide-icon>
                </div>
                <h3 class="text-lg font-bold text-slate-900 mb-2">{{ step.title }}</h3>
                <p class="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">{{ step.desc }}</p>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- ═══════ FEATURED VEHICLES ═══════ -->
    <section class="py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-end justify-between mb-12 fo-reveal" [class.visible]="sectionsVisible()['vehicles']">
          <div>
            <p class="text-sm font-bold uppercase tracking-wider text-blue-600 mb-3">Nos vehicules</p>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900">Vehicules populaires</h2>
          </div>
          <a routerLink="/search" class="hidden sm:flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
            Voir tout <lucide-icon [img]="ArrowRightIcon" [size]="16"></lucide-icon>
          </a>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (v of featuredVehicles(); track v.id; let i = $index) {
            <div class="fo-card-hover bg-white rounded-2xl border border-slate-100 overflow-hidden fo-reveal"
                 [class.visible]="sectionsVisible()['vehicles']" [style.transition-delay]="(i * 100) + 'ms'">
              <!-- Image -->
              <div class="relative h-48 bg-slate-100 overflow-hidden">
                <img [src]="'https://images.unsplash.com/photo-' + vehicleImages[i % vehicleImages.length] + '?w=600&q=80'" alt=""
                     class="w-full h-full object-cover" loading="lazy" />
                <div class="absolute top-3 left-3">
                  <span class="px-3 py-1 text-xs font-bold text-white bg-blue-500/90 backdrop-blur-sm rounded-lg">{{ v.category?.name || 'Standard' }}</span>
                </div>
              </div>
              <!-- Info -->
              <div class="p-5">
                <h3 class="text-lg font-bold text-slate-900 mb-1">{{ v.vehicleModel?.brand?.name }} {{ v.vehicleModel?.name }}</h3>
                <div class="flex items-center gap-1 text-amber-400 mb-3">
                  @for (s of [1,2,3,4,5]; track s) {
                    <lucide-icon [img]="StarIcon" [size]="14"></lucide-icon>
                  }
                  <span class="text-xs text-slate-400 ml-1">5.0</span>
                </div>
                <div class="flex items-center gap-4 text-xs text-slate-400 mb-4">
                  <span class="flex items-center gap-1"><lucide-icon [img]="UsersIcon" [size]="14"></lucide-icon> 5 places</span>
                  <span class="flex items-center gap-1"><lucide-icon [img]="SettingsIcon" [size]="14"></lucide-icon> Auto</span>
                  <span class="flex items-center gap-1"><lucide-icon [img]="FuelIcon" [size]="14"></lucide-icon> Diesel</span>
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

        <div class="mt-8 text-center sm:hidden">
          <a routerLink="/search" class="inline-flex items-center gap-2 text-sm font-semibold text-blue-600">
            Voir tous les vehicules <lucide-icon [img]="ArrowRightIcon" [size]="16"></lucide-icon>
          </a>
        </div>
      </div>
    </section>

    <!-- ═══════ CITIES ═══════ -->
    <section class="py-24 bg-slate-50" id="cities">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12 fo-reveal" [class.visible]="sectionsVisible()['cities']">
          <p class="text-sm font-bold uppercase tracking-wider text-blue-600 mb-3">Partout au Maroc</p>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900">Villes populaires</h2>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (city of cityCards(); track city.name; let i = $index) {
            <a (click)="navigateToCity(city)" class="relative group rounded-2xl overflow-hidden h-48 fo-card-hover fo-reveal cursor-pointer"
               [class.visible]="sectionsVisible()['cities']" [style.transition-delay]="(i * 80) + 'ms'">
              <img [src]="city.img" alt="" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
              <div class="absolute bottom-0 left-0 right-0 p-5 flex items-end justify-between">
                <h3 class="text-lg font-bold text-white">{{ city.name }}</h3>
                <span class="px-3 py-1 text-xs font-semibold text-white bg-white/20 backdrop-blur-sm rounded-lg">{{ city.agencies }} agences</span>
              </div>
            </a>
          }
        </div>
      </div>
    </section>

    <!-- ═══════ TESTIMONIALS ═══════ -->
    <section class="py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12 fo-reveal" [class.visible]="sectionsVisible()['testimonials']">
          <p class="text-sm font-bold uppercase tracking-wider text-blue-600 mb-3">Temoignages</p>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900">Ce que disent nos clients</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          @for (t of testimonials; track t.name; let i = $index) {
            <div class="bg-white rounded-2xl border border-slate-100 p-6 fo-card-hover fo-reveal"
                 [class.visible]="sectionsVisible()['testimonials']" [style.transition-delay]="(i * 100) + 'ms'">
              <div class="flex items-center gap-1 text-amber-400 mb-4">
                @for (s of [1,2,3,4,5]; track s) {
                  <lucide-icon [img]="StarIcon" [size]="14"></lucide-icon>
                }
              </div>
              <p class="text-sm text-slate-600 leading-relaxed mb-6 italic">"{{ t.text }}"</p>
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                  {{ t.name[0] }}
                </div>
                <div>
                  <p class="text-sm font-bold text-slate-800">{{ t.name }}</p>
                  <p class="text-xs text-slate-400">{{ t.city }}</p>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- ═══════ CTA ═══════ -->
    <section class="py-24 bg-gradient-to-r from-blue-600 to-indigo-600 relative overflow-hidden">
      <div class="absolute inset-0 opacity-10">
        <div class="absolute top-10 right-10 w-64 h-64 rounded-full bg-white blur-3xl"></div>
        <div class="absolute bottom-10 left-10 w-96 h-96 rounded-full bg-white blur-3xl"></div>
      </div>
      <div class="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 class="text-3xl sm:text-5xl font-extrabold text-white mb-6">Pret a prendre la route ?</h2>
        <p class="text-lg text-white/70 mb-10 max-w-xl mx-auto">Trouvez le vehicule ideal parmi des centaines d'offres au meilleur prix.</p>
        <a routerLink="/search" class="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-600 font-bold text-sm rounded-xl shadow-xl hover:shadow-2xl transition-all duration-200 btn-press">
          <lucide-icon [img]="SearchIcon" [size]="18"></lucide-icon>
          Rechercher un vehicule
        </a>
      </div>
    </section>
  `
})
export class LandingComponent implements AfterViewInit {
  private router = inject(Router);
  private api = inject(ApiService);
  private elRef = inject(ElementRef);

  SearchIcon = Search; MapPinIcon = MapPin; CalendarIcon = CalendarDays;
  CarIcon = Car; CalendarCheckIcon = CalendarCheck; ShieldIcon = ShieldCheck;
  StarIcon = Star; ArrowRightIcon = ArrowRight; ChevronLeftIcon = ChevronLeft; ChevronRightIcon = ChevronRight;
  UsersIcon = Users; FuelIcon = Fuel; SettingsIcon = Settings2;

  // Reactive form controls
  citySearchCtrl = new FormControl('');
  startDateCtrl = new FormControl('');
  endDateCtrl = new FormControl('');

  // City autocomplete state
  citySuggestions = signal<CityResult[]>([]);
  showCityDropdown = signal(false);
  selectedCity = signal<CityResult | null>(null);

  steps = [
    { num: '01', icon: Search, title: 'Recherchez', desc: 'Entrez votre ville, vos dates et trouvez le vehicule parfait parmi des centaines d\'offres.' },
    { num: '02', icon: CalendarCheck, title: 'Reservez en ligne', desc: 'Comparez les prix, choisissez vos options et reservez en quelques clics.' },
    { num: '03', icon: Car, title: 'Partez serein', desc: 'Recuperez votre vehicule a l\'agence et profitez de votre voyage en toute tranquillite.' }
  ];

  cityCards = signal<{name: string; agencies: number; img: string; id: string}[]>([
    { name: 'Casablanca', agencies: 0, img: 'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=600&q=80', id: '' },
    { name: 'Marrakech', agencies: 0, img: 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=600&q=80', id: '' },
    { name: 'Tanger', agencies: 0, img: 'https://images.unsplash.com/photo-1581888227599-779811939961?w=600&q=80', id: '' },
    { name: 'Rabat', agencies: 0, img: 'https://images.unsplash.com/photo-1572204292164-b35ba943fca7?w=600&q=80', id: '' },
    { name: 'Agadir', agencies: 0, img: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80', id: '' },
    { name: 'Fès', agencies: 0, img: 'https://images.unsplash.com/photo-1580502304784-8985b7eb7260?w=600&q=80', id: '' }
  ]);

  testimonials = [
    { name: 'Amine B.', city: 'Casablanca', text: 'Service impeccable ! J\'ai trouve une voiture en 5 minutes. Le processus de reservation est fluide et l\'agence etait tres professionnelle.' },
    { name: 'Sara K.', city: 'Marrakech', text: 'KarFlow m\'a permis de comparer facilement les offres. J\'ai economise 30% par rapport a ma location habituelle. Je recommande !' },
    { name: 'Youssef M.', city: 'Tanger', text: 'Application tres intuitive, prix competitifs et un excellent service client. Mon experience a ete parfaite du debut a la fin.' }
  ];

  vehicleCount = signal(0);
  featuredVehicles = signal<any[]>([]);
  sectionsVisible = signal<Record<string, boolean>>({});

  vehicleImages = [
    '1494976388531-d1058494cdd8',
    '1502877338535-766e1452684a',
    '1553440569-bcc63803a83d',
    '1542362567-b07e54358753',
    '1549317661-bd12d8a1dbe6',
    '1580273916550-e323be2ae537'
  ];

  @HostListener('document:click', ['$event'])
  onDocClick(event: Event): void {
    if (!this.elRef.nativeElement.querySelector('.relative')?.contains(event.target)) {
      this.showCityDropdown.set(false);
    }
  }

  ngAfterViewInit(): void {
    this.loadVehicleCount();
    this.loadFeaturedVehicles();
    this.loadCityCards();
    this.setupScrollObserver();
    this.setupCityAutocomplete();
  }

  private loadVehicleCount(): void {
    this.api.get<any>('/public/search', { page: 0, size: 1 }).pipe(
      catchError(() => of({ totalElements: 0 }))
    ).subscribe(res => {
      this.vehicleCount.set(res?.totalElements ?? 0);
    });
  }

  private setupCityAutocomplete(): void {
    this.citySearchCtrl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => {
        if (!query || query.length < 1) {
          return of([]);
        }
        // Reset selected city when user types
        this.selectedCity.set(null);
        return this.api.get<any>('/public/cities', { q: query }).pipe(
          catchError(() => of([]))
        );
      })
    ).subscribe(results => {
      // Handle both paginated and direct array responses
      const cities = Array.isArray(results) ? results : (results?.content || []);
      this.citySuggestions.set(cities);
      this.showCityDropdown.set(cities.length > 0);
    });
  }

  selectCity(city: CityResult): void {
    this.selectedCity.set(city);
    this.citySearchCtrl.setValue(city.name, { emitEvent: false });
    this.showCityDropdown.set(false);
  }

  private loadFeaturedVehicles(): void {
    this.api.getPage<any>('/public/vehicles', 0, 6).subscribe({
      next: res => this.featuredVehicles.set(res.content),
      error: () => {}
    });
  }

  private loadCityCards(): void {
    this.api.get<any>('/public/cities').pipe(
      catchError(() => of([]))
    ).subscribe(results => {
      const cities: any[] = Array.isArray(results) ? results : (results?.content || []);
      const defaultImages: Record<string, string> = {
        'casablanca': 'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46?w=600&q=80',
        'marrakech': 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=600&q=80',
        'tanger': 'https://images.unsplash.com/photo-1581888227599-779811939961?w=600&q=80',
        'rabat': 'https://images.unsplash.com/photo-1572204292164-b35ba943fca7?w=600&q=80',
        'agadir': 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80',
        'fès': 'https://images.unsplash.com/photo-1580502304784-8985b7eb7260?w=600&q=80',
      };
      this.cityCards.update(cards =>
        cards.map(card => {
          const match = cities.find((c: any) => c.name.toLowerCase() === card.name.toLowerCase());
          return {
            ...card,
            id: match?.id || '',
            agencies: match?.agencyCount ?? 0
          };
        })
      );
    });
  }

  navigateToCity(city: { name: string; id: string }): void {
    const params: any = {};
    if (city.id) {
      params.cityId = city.id;
    } else {
      params.city = city.name;
    }
    this.router.navigate(['/search'], { queryParams: params });
  }

  private setupScrollObserver(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    const sectionKeys = ['how', 'cities', 'vehicles', 'testimonials'];

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const key = entry.target.getAttribute('data-reveal') || '';
          this.sectionsVisible.update(v => ({ ...v, [key]: true }));
        }
      });
    }, { threshold: 0.15 });

    setTimeout(() => {
      document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
      document.querySelectorAll('section').forEach((section, i) => {
        const key = ['hero', 'how', 'vehicles', 'cities', 'testimonials', 'cta'][i] || 'cta';
        section.setAttribute('data-reveal', key);
        observer.observe(section);
      });
    }, 100);
  }

  doSearch(): void {
    const params: any = {};
    const city = this.selectedCity();
    if (city) {
      params.cityId = city.id;
    } else if (this.citySearchCtrl.value) {
      params.city = this.citySearchCtrl.value;
    }
    if (this.startDateCtrl.value) params.from = this.startDateCtrl.value;
    if (this.endDateCtrl.value) params.to = this.endDateCtrl.value;
    this.router.navigate(['/search'], { queryParams: params });
  }
}
