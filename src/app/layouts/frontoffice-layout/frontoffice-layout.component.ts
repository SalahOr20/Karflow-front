import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FoNavbarComponent } from '../../shared/components/fo-navbar/fo-navbar.component';
import { FoFooterComponent } from '../../shared/components/fo-footer/fo-footer.component';

@Component({
  selector: 'app-frontoffice-layout',
  standalone: true,
  imports: [RouterOutlet, FoNavbarComponent, FoFooterComponent],
  template: `
    <div class="fo-body min-h-screen flex flex-col">
      <app-fo-navbar />
      <main class="flex-1">
        <router-outlet />
      </main>
      <app-fo-footer />
    </div>
  `
})
export class FrontofficeLayoutComponent {}
