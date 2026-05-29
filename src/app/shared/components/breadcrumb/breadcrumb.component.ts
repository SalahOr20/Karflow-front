import { Component, inject, signal, DestroyRef } from '@angular/core';
import { Router, NavigationEnd, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideAngularModule, Home, ChevronRight } from 'lucide-angular';

interface Breadcrumb {
  label: string;
  url: string;
  isLast: boolean;
}

const LABELS: Record<string, string> = {
  backoffice:  'Backoffice',
  dashboard:   'Tableau de bord',
  vehicles:    'Véhicules',
  clients:     'Clients',
  rentals:     'Locations',
  billing:     'Facturation',
  claims:      'Réclamations',
  settings:    'Paramètres',
};

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <nav class="flex items-center gap-1.5 text-sm text-slate-400">
      <a routerLink="/backoffice/dashboard" class="hover:text-blue-500 transition-colors">
        <lucide-icon [img]="HomeIcon" [size]="15"></lucide-icon>
      </a>
      @for (crumb of breadcrumbs(); track crumb.url) {
        <lucide-icon [img]="ChevronRightIcon" [size]="14" class="text-slate-300"></lucide-icon>
        @if (crumb.isLast) {
          <span class="text-slate-600 font-medium">{{ crumb.label }}</span>
        } @else {
          <a [routerLink]="crumb.url" class="hover:text-blue-500 transition-colors">{{ crumb.label }}</a>
        }
      }
    </nav>
  `
})
export class BreadcrumbComponent {
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  HomeIcon = Home;
  ChevronRightIcon = ChevronRight;

  breadcrumbs = signal<Breadcrumb[]>([]);

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(e => this.buildBreadcrumbs(e.urlAfterRedirects || e.url));

    // Build initial breadcrumbs
    this.buildBreadcrumbs(this.router.url);
  }

  private buildBreadcrumbs(url: string) {
    const segments = url.split('/').filter(Boolean);
    const crumbs: Breadcrumb[] = [];
    let accumulated = '';

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      accumulated += '/' + seg;
      const label = LABELS[seg] || this.capitalize(seg);
      crumbs.push({ label, url: accumulated, isLast: i === segments.length - 1 });
    }

    this.breadcrumbs.set(crumbs);
  }

  private capitalize(s: string): string {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
}
