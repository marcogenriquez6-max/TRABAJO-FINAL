import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './sidebar.component';
import { HeaderComponent } from './header.component';
import { LayoutService } from '../../services/layout.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, HeaderComponent],
  template: `
    <app-sidebar />
    <div [class.lg:ml-64]="!layout.isSidebarCollapsed()" [class.lg:ml-16]="layout.isSidebarCollapsed()"
         class="ml-0 transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] min-h-screen flex flex-col">
      <app-header />
      <main class="flex-1 p-4 lg:p-6 max-w-screen-2xl w-full">
        <router-outlet />
      </main>
    </div>
  `
})
export class MainLayoutComponent {
  constructor(public layout: LayoutService) {}
}
