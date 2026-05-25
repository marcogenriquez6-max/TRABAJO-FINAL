import { Component, signal, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LayoutService } from '../../services/layout.service';

@Component({
  selector: 'app-header',
  standalone: true,
  template: `
    <header class="h-16 bg-white/70 backdrop-blur-2xl border-b border-slate-200/40 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30 transition-all duration-200 shadow-sm shadow-black/[0.02]">
      <div class="flex items-center gap-4">
        <button (click)="layout.toggleSidebar()"
                class="btn-icon hover:bg-slate-100 hover:text-indigo-600 transition-all duration-200">
          <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"/>
          </svg>
        </button>

        <nav class="hidden sm:flex items-center gap-2 text-sm">
          <span class="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-violet-500 tracking-wider uppercase">SIGEEN</span>
          <svg class="w-3 h-3 text-slate-300" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5"/>
          </svg>
          <span class="text-sm font-semibold text-slate-800">{{ currentPage }}</span>
        </nav>

        <div class="hidden md:flex relative ml-4">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>
          <input #searchInput (input)="onSearch(searchInput.value)" (keydown.escape)="searchQuery.set(''); searchInput.value = ''"
                 class="w-64 lg:w-80 h-9 pl-10 pr-4 rounded-xl text-sm bg-slate-100/80 border border-slate-200/50 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-300/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 transition-all duration-200"
                 placeholder="Buscar en el sistema...">
        </div>
      </div>

      <div class="flex items-center gap-1">
        <button class="btn-icon relative hover:text-indigo-600 hover:bg-indigo-50 transition-all duration-200" title="Notificaciones">
          <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"/>
          </svg>
          <span class="absolute top-2 right-2 w-[6px] h-[6px] rounded-full bg-indigo-500 ring-2 ring-white animate-pulse"></span>
        </button>

        <button (click)="toggleFullscreen()"
                class="btn-icon hidden sm:flex hover:text-indigo-600 hover:bg-indigo-50 transition-all duration-200"
                [title]="isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'">
          @if (isFullscreen) {
            <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25"/>
            </svg>
          } @else {
            <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15"/>
            </svg>
          }
        </button>

        <div class="relative profile-menu">
          <button (click)="profileOpen.set(!profileOpen())"
                  class="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-slate-100/70 transition-all duration-200 border border-transparent hover:border-slate-200/50 hover:shadow-sm">
            <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-[11px] font-bold shadow-md shadow-indigo-500/10 ring-1 ring-white/20">
              {{ (auth.currentUser()?.nombre_usuario || '?').charAt(0).toUpperCase() }}
            </div>
            <div class="hidden sm:flex flex-col leading-tight text-left">
              <span class="text-xs font-semibold text-slate-700">{{ auth.currentUser()?.nombre_usuario }}</span>
              <span class="text-[9px] text-indigo-500/60 font-medium uppercase tracking-wider">{{ auth.currentUser()?.rol }}</span>
            </div>
            <svg class="hidden sm:block w-3 h-3 text-slate-400 transition-transform duration-200" [class.rotate-180]="profileOpen()" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5"/>
            </svg>
          </button>

          @if (profileOpen()) {
            <div class="absolute right-0 top-full mt-2 w-56 py-2 bg-white rounded-2xl shadow-premium-lg border border-slate-100/80 animate-scale-in">
              <div class="px-4 py-3 border-b border-slate-100">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold shadow-md">
                    {{ (auth.currentUser()?.nombre_usuario || '?').charAt(0).toUpperCase() }}
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-slate-800">{{ auth.currentUser()?.nombre_usuario }}</p>
                    <p class="text-xs text-indigo-500 font-medium capitalize">{{ auth.currentUser()?.rol }}</p>
                  </div>
                </div>
              </div>
              <div class="py-1">
                <button (click)="auth.logout()" class="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors rounded-lg">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"/>
                  </svg>
                  Cerrar sesión
                </button>
              </div>
            </div>
          }
        </div>
      </div>
    </header>
  `
})
export class HeaderComponent {
  profileOpen = signal(false);
  isFullscreen = false;
  searchQuery = signal('');

  constructor(
    public auth: AuthService,
    private router: Router,
    public layout: LayoutService
  ) {}

  get currentPage(): string {
    const path = this.router.url.split('?')[0].replace(/^\//, '') || 'Dashboard';
    return path.charAt(0).toUpperCase() + path.slice(1);
  }

  onSearch(query: string) {
    this.searchQuery.set(query);
    if (query.length >= 2) {
      const path = this.router.url.split('?')[0].replace(/^\//, '') || 'dashboard';
      this.router.navigate([`/${path}`], { queryParams: { q: query } });
    }
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => this.isFullscreen = true).catch(() => {});
    } else {
      document.exitFullscreen().then(() => this.isFullscreen = false).catch(() => {});
    }
  }

  @HostListener('document:fullscreenchange')
  onFullscreenChange() {
    this.isFullscreen = !!document.fullscreenElement;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (this.profileOpen() && !target.closest('.profile-menu')) {
      this.profileOpen.set(false);
    }
  }
}
