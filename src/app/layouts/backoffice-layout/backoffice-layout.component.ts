import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { TopbarComponent } from '../../shared/components/topbar/topbar.component';

@Component({
  selector: 'app-backoffice-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent],
  template: `
    <app-sidebar />
    <app-topbar />
    <main class="min-h-screen transition-all duration-300 ease-out"
          style="margin-left: 260px; padding-top: 64px;">
      <div class="p-6 lg:p-8 animate-fade-in-up">
        <router-outlet />
      </div>
    </main>
  `
})
export class BackofficeLayoutComponent {}
