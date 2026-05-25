import { Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LayoutService } from '../../services/layout.service';

interface MenuItem {
  path: string;
  label: string;
  icon: string;
  badge: string | null;
  roles: string[];
}

interface MenuSection {
  label: string;
  items: MenuItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink],
  template: `
    <aside [class.w-64]="!collapsed()" [class.w-[72px]]="collapsed()"
           class="fixed left-0 top-0 h-screen z-40 flex flex-col transition-all duration-300 ease-out-expo
                  bg-gradient-to-b from-[#0a0f1e] via-[#0f1529] to-[#0a0f1e]
                  border-r border-white/[0.04] overflow-hidden shadow-2xl shadow-black/30">

      <div class="relative shrink-0 flex items-center border-b border-white/[0.04]"
           [class.h-16]="!collapsed()" [class.h-16]="collapsed()"
           [class.justify-center]="collapsed()" [class.px-4]="!collapsed()">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0 relative">
            <div class="absolute inset-0 rounded-xl bg-white/10 blur-sm"></div>
            <svg class="w-[18px] h-[18px] text-white relative z-10" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016a3.001 3.001 0 003.75.614m-16.5 0a3.004 3.004 0 01-.621-4.72L4.318 3.44A1.5 1.5 0 015.378 3h13.243a1.5 1.5 0 011.06.44l1.19 1.189a3 3 0 01-.621 4.72m-13.5 8.65h3.75a.75.75 0 00.75-.75V13.5a.75.75 0 00-.75-.75H6.75a.75.75 0 00-.75.75v3.75c0 .415.336.75.75.75z"/>
            </svg>
          </div>
          @if (!collapsed()) {
            <div class="flex flex-col">
              <span class="text-sm font-bold text-white tracking-tight leading-none">NovaCargo</span>
              <span class="text-[9px] text-indigo-400/40 font-medium tracking-[0.15em] uppercase leading-tight mt-0.5">SIGEEN</span>
            </div>
          }
        </div>
      </div>

      <div class="flex-1 overflow-y-auto py-3 scrollbar-sidebar"
           [class.px-2]="collapsed()" [class.px-2.5]="!collapsed()">
        @for (section of menuSections(); track section.label) {
          @if (!collapsed()) {
            <div class="px-3 mt-3 mb-1.5 first:mt-0">
              <span class="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/[0.12]">{{ section.label }}</span>
            </div>
          }
          <div class="space-y-0.5" [class.space-y-1]="collapsed()">
            @for (item of section.items; track item.path) {
              @if (item.roles.includes(auth.currentUser()?.rol || '')) {
                <a [routerLink]="item.path"
                   class="group relative flex items-center rounded-xl transition-all duration-200"
                   [class.gap-3]="!collapsed()" [class.justify-center]="collapsed()"
                   [class.px-3]="!collapsed()" [class.px-0]="collapsed()"
                   [class.py-2.5]="!collapsed()" [class.py-3]="collapsed()"
                   [class.is-active]="isActive(item.path)"
                   [title]="collapsed() ? item.label : ''">
                  <span class="relative z-10 flex items-center justify-center w-5 h-5"
                        [class.!text-indigo-300]="isActive(item.path)"
                        [class.text-white/50]="!isActive(item.path)"
                        [class.group-hover:text-white/80]="!isActive(item.path)">
                    @switch (item.icon) {
                      @case ('dashboard') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"/></svg> }
                      @case ('clientes') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg> }
                      @case ('sucursales') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z"/></svg> }
                      @case ('encomiendas') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"/></svg> }
                      @case ('envios') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"/></svg> }
                      @case ('seguimiento') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z"/></svg> }
                      @case ('pagos') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z"/></svg> }
                      @case ('facturas') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"/></svg> }
                      @case ('usuarios') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/></svg> }
                      @case ('empleados') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/></svg> }
                      @case ('reportes') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"/></svg> }
                    }
                  </span>
                    @if (!collapsed()) {
                    <span class="relative z-10 text-sm text-white/70 group-hover:text-white/90 transition-colors"
                          [class.!text-white]="isActive(item.path)">{{ item.label }}</span>
                    @if (item.badge && auth.isAdmin()) {
                      <span class="relative z-10 ml-auto px-1.5 py-0.5 text-[8px] font-bold rounded-md"
                            [class.bg-indigo-500/20]="!isActive(item.path)"
                            [class.text-indigo-300]="!isActive(item.path)"
                            [class.bg-white/15]="isActive(item.path)"
                            [class.text-white]="isActive(item.path)">{{ item.badge }}</span>
                    }
                  }
                  @if (isActive(item.path)) {
                    <div class="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500/12 to-violet-500/8
                                border border-white/[0.04] shadow-inner shadow-white/[0.02]"></div>
                  } @else {
                    <div class="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white/[0.04]"></div>
                  }
                </a>
              }
            }
          </div>
        }
      </div>

      <div class="relative shrink-0 border-t border-white/[0.04] bg-white/[0.02] flex items-center justify-center p-3">
        <div class="flex items-center gap-2.5 w-full truncate"
             [class.justify-center]="collapsed()">
          @if (!collapsed()) {
            <div class="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-[10px] font-bold shadow-lg shadow-indigo-500/10 ring-1 ring-white/[0.06] shrink-0">
              {{ (auth.currentUser()?.nombre_usuario || '?').charAt(0).toUpperCase() }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-xs font-medium text-white/60 truncate leading-tight">{{ auth.currentUser()?.nombre_usuario || 'Usuario' }}</p>
              <p class="text-[8px] text-indigo-400/30 uppercase tracking-wider font-medium leading-tight mt-0.5">{{ auth.currentUser()?.rol || '' }}</p>
            </div>
          } @else {
            <div class="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-[10px] font-bold shadow-lg shadow-indigo-500/10 ring-1 ring-white/[0.06]"
                 [title]="auth.currentUser()?.nombre_usuario || 'Usuario'">
              {{ (auth.currentUser()?.nombre_usuario || '?').charAt(0).toUpperCase() }}
            </div>
          }
        </div>
      </div>
    </aside>
  `,
  styles: [`
    :host { display: contents; }
    .scrollbar-sidebar::-webkit-scrollbar { width: 3px; }
    .scrollbar-sidebar::-webkit-scrollbar-track { background: transparent; }
    .scrollbar-sidebar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.04); border-radius: 4px; }
    .scrollbar-sidebar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.08); }
    .is-active {
      color: white !important;
      position: relative;
    }
    .is-active::before {
      content: '';
      position: absolute;
      left: 3px;
      top: 50%;
      transform: translateY(-50%);
      width: 3px;
      height: 55%;
      background: linear-gradient(to bottom, #818cf8, #a855f7, #c084fc);
      border-radius: 0 3px 3px 0;
      box-shadow: 0 0 12px rgba(129,140,248,0.5), 0 0 24px rgba(129,140,248,0.1);
    }
    .is-active::after {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.04));
      border-radius: inherit;
      pointer-events: none;
    }
    @-webkit-keyframes pulse-glow {
      0%, 100% { opacity: 0.4; }
      50% { opacity: 0.8; }
    }
    @keyframes pulse-glow {
      0%, 100% { opacity: 0.4; }
      50% { opacity: 0.8; }
    }
    .sidebar-icon-active {
      animation: pulse-glow 2s ease-in-out infinite;
    }
  `]
})
export class SidebarComponent {
  collapsed = computed(() => this.layout.isSidebarCollapsed());

  constructor(public auth: AuthService, private layout: LayoutService) {}

  menuSections = computed<MenuSection[]>(() => {
    const role = this.auth.currentUser()?.rol;
    const isAdmin = role === 'admin';
    const isOperador = role === 'operador';
    const isEmpleado = role === 'empleado';

    const sections = [
      {
        label: 'Principal',
        items: [
          { path: '/dashboard', label: 'Dashboard', icon: 'dashboard', badge: null as string | null as string | null, roles: ['admin', 'operador', 'empleado'] },
        ]
      },
    ];

    if (isAdmin || isOperador) {
      sections.push({
        label: 'Gestión',
        items: [
          { path: '/clientes', label: 'Clientes', icon: 'clientes', badge: null as string | null, roles: ['admin', 'operador'] },
          { path: '/sucursales', label: 'Sucursales', icon: 'sucursales', badge: null as string | null, roles: ['admin', 'operador'] },
          { path: '/encomiendas', label: 'Encomiendas', icon: 'encomiendas', badge: null as string | null, roles: ['admin', 'operador'] },
          { path: '/envios', label: 'Envíos', icon: 'envios', badge: null as string | null, roles: ['admin', 'operador'] },
          { path: '/seguimiento', label: 'Seguimiento', icon: 'seguimiento', badge: null as string | null, roles: ['admin', 'operador'] },
        ]
      });
    }

    if (isEmpleado) {
      sections.push({
        label: 'Operaciones',
        items: [
          { path: '/envios', label: 'Envíos', icon: 'envios', badge: null as string | null, roles: ['empleado'] },
          { path: '/seguimiento', label: 'Seguimiento', icon: 'seguimiento', badge: null as string | null, roles: ['empleado'] },
        ]
      });
    }

    if (isAdmin || isOperador) {
      sections.push({
        label: 'Financiero',
        items: [
          { path: '/pagos', label: 'Pagos', icon: 'pagos', badge: null as string | null, roles: ['admin', 'operador'] },
          { path: '/facturas', label: 'Facturas', icon: 'facturas', badge: null as string | null, roles: ['admin', 'operador'] },
        ]
      });
    }

    if (isAdmin) {
      sections.push({
        label: 'Administración',
        items: [
          { path: '/usuarios', label: 'Usuarios', icon: 'usuarios', badge: 'Admin', roles: ['admin'] },
          { path: '/empleados', label: 'Empleados', icon: 'empleados', badge: null as string | null, roles: ['admin'] },
          { path: '/reportes', label: 'Reportes', icon: 'reportes', badge: null as string | null, roles: ['admin'] },
        ]
      });
    }

    if (isOperador) {
      sections.push({
        label: 'Reportes',
        items: [
          { path: '/reportes', label: 'Reportes', icon: 'reportes', badge: null as string | null, roles: ['operador'] },
        ]
      });
    }

    return sections;
  });

  isActive(path: string): boolean {
    return window.location.pathname === path;
  }
}
