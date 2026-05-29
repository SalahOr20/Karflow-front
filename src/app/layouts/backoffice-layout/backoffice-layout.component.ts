import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { TopbarComponent } from '../../shared/components/topbar/topbar.component';
import { TrialBannerComponent } from '../../shared/components/trial-banner/trial-banner.component';
import { SidebarService } from '../../shared/services/sidebar.service';

@Component({
  selector: 'app-backoffice-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, TrialBannerComponent],
  template: `
    <app-sidebar />
    <app-topbar />
    <div class="transition-all duration-300 ease-out"
         [style.margin-left.px]="sidebarService.collapsed() ? 72 : 260"
         style="padding-top: 64px;">
      <app-trial-banner />
      <main class="min-h-screen">
        <div class="p-6 lg:p-8">
          <router-outlet />
        </div>
      </main>
    </div>
  `
})
export class BackofficeLayoutComponent {
  sidebarService = inject(SidebarService);
}
