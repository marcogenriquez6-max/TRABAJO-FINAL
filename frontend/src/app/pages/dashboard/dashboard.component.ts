import { Component, OnInit, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../services/api.service';

interface KpiCard {
  label: string; icon: string; value: string; prefix?: string;
  accent: string; accent2: string;
  bgLight: string; bgDark: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="space-y-6 animate-fade-in">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Panel Principal</h1>
          <p class="text-sm text-slate-400 mt-1 font-medium">{{ fecha }}</p>
        </div>
        <div class="flex items-center gap-2 px-4 py-2.5 glass-premium rounded-2xl shadow-sm">
          <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span class="text-sm text-slate-600 font-medium">Sistema en línea</span>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        @for (kpi of kpis; track kpi.label; let i = $index) {
          <div class="kpi-card animate-fade-in-up"
               [class.stagger-1]="i === 0" [class.stagger-2]="i === 1"
               [class.stagger-3]="i === 2" [class.stagger-4]="i === 3"
               [style.--kpi-bg-1]="kpi.bgLight" [style.--kpi-bg-2]="kpi.bgDark"
               [style.--kpi-accent]="kpi.accent" [style.--kpi-accent-2]="kpi.accent2">
            <div class="flex items-start justify-between">
              <div class="space-y-2">
                <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">{{ kpi.label }}</p>
                <p class="kpi-value" [style.color]="kpi.accent">
                  @if (kpi.prefix) { <span class="text-base font-semibold text-slate-400">{{ kpi.prefix }}</span> }
                  {{ kpi.value }}
                </p>
              </div>
              <div class="kpi-icon" [style.background]="'linear-gradient(135deg, ' + kpi.accent + ', ' + kpi.accent2 + ')'">
                @switch (kpi.icon) {
                  @case ('users') {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>
                  }
                  @case ('truck') {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"/></svg>
                  }
                  @case ('wallet') {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z"/></svg>
                  }
                  @case ('cash') {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  }
                }
              </div>
            </div>
          </div>
        }
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card p-6">
          <div class="flex items-center justify-between mb-5">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl gradient-primary flex items-center justify-center shadow-lg shadow-indigo-500/15">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"/></svg>
              </div>
              <div>
                <h3 class="font-semibold text-slate-900">Envíos Recientes</h3>
                <p class="text-xs text-slate-400">Últimos registros</p>
              </div>
            </div>
            <span class="text-xs text-slate-400 font-medium">{{ enviosRecientes().length }} envíos</span>
          </div>
          <div class="space-y-2">
            @for (item of enviosRecientes(); track item.id) {
              <div class="flex items-center justify-between p-3.5 rounded-xl transition-all duration-200 hover-card"
                   style="background: linear-gradient(135deg, rgba(248,250,252,0.8), rgba(255,255,255,0.4));">
                <div class="flex items-center gap-3.5">
                  <div class="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center text-white text-xs font-bold shadow-sm shadow-indigo-500/10">#{{ item.id }}</div>
                  <div>
                    <p class="text-sm font-medium text-slate-800">Envío #{{ item.id }}</p>
                    <p class="text-xs text-slate-400 mt-0.5">{{ item.fechaEnvio | date:'dd MMM yyyy, HH:mm' }}</p>
                  </div>
                </div>
                <span class="badge-info px-3 py-1">{{ item.estado?.nombre || 'N/A' }}</span>
              </div>
            } @empty {
              <div class="text-center py-12">
                <svg class="w-12 h-12 mx-auto text-slate-200 mb-3" fill="none" stroke="currentColor" stroke-width="1" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"/></svg>
                <p class="text-sm text-slate-400">Sin envíos recientes</p>
              </div>
            }
          </div>
        </div>

        <div class="card p-6">
          <div class="flex items-center justify-between mb-5">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/15 gradient-success">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z"/></svg>
              </div>
              <div>
                <h3 class="font-semibold text-slate-900">Actividad Reciente</h3>
                <p class="text-xs text-slate-400">Últimos seguimientos</p>
              </div>
            </div>
          </div>
          <div class="timeline">
            @for (item of seguimientosRecientes(); track item.id; let i = $index) {
              <div class="timeline-item" [class.completed]="i === 0">
                <div class="flex items-center justify-between">
                  <div>
                    <p class="text-sm font-medium text-slate-800">{{ item.ubicacion || 'Sin ubicación' }}</p>
                    <p class="text-xs text-slate-400 mt-0.5">{{ item.observaciones }}</p>
                  </div>
                  <span class="text-xs text-slate-400 font-mono">{{ item.fecha | date:'dd MMM HH:mm' }}</span>
                </div>
              </div>
            } @empty {
              <div class="text-center py-12">
                <svg class="w-12 h-12 mx-auto text-slate-200 mb-3" fill="none" stroke="currentColor" stroke-width="1" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                <p class="text-sm text-slate-400">Sin actividad reciente</p>
              </div>
            }
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="card p-6">
          <h3 class="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
            Ingresos por Método
          </h3>
          @if (ingresosPorMetodo().length > 0) {
            <div class="relative">
              <svg class="w-full" viewBox="0 0 280 160" xmlns="http://www.w3.org/2000/svg">
                <rect x="0" y="0" width="280" height="160" fill="none"/>
                @for (m of ingresosPorMetodo(); track i; let i = $index) {
                  @let barH = m.monto / maxIngreso() * 100;
                  @let x = 30 + i * 80;
                  @let color = i === 0 ? '#6366f1' : i === 1 ? '#10b981' : '#f59e0b';
                  <rect [attr.x]="x" y="140" width="40" height="0" fill="none"
                    [attr.stroke]="color" stroke-width="2" rx="4">
                    <animate attributeName="height" from="0" [attr.to]="barH" dur="1s" fill="freeze"/>
                    <animate attributeName="y" from="140" [attr.to]="140 - barH" dur="1s" fill="freeze"/>
                  </rect>
                  <rect [attr.x]="x + 2" y="140" width="36" height="0"
                    [attr.fill]="color" opacity="0.7" rx="3">
                    <animate attributeName="height" from="0" [attr.to]="barH" dur="1s" fill="freeze"/>
                    <animate attributeName="y" from="140" [attr.to]="140 - barH" dur="1s" fill="freeze"/>
                  </rect>
                  <text [attr.x]="x + 20" y="155" text-anchor="middle" fill="#94a3b8" font-size="8">{{ m.metodo }}</text>
                  <text [attr.x]="x + 20" [attr.y]="140 - barH - 6" text-anchor="middle" font-size="9" font-weight="bold" fill="#1e293b">Bs{{ m.monto }}</text>
                }
                <line x1="25" y1="140" x2="255" y2="140" stroke="#e2e8f0" stroke-width="1"/>
              </svg>
            </div>
          } @else {
            <div class="text-center py-8">
              <svg class="w-10 h-10 mx-auto text-slate-200 mb-2" fill="none" stroke="currentColor" stroke-width="1" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <p class="text-sm text-slate-400">Sin ingresos registrados</p>
            </div>
          }
        </div>

        <div class="card p-6">
          <h3 class="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Envíos por Estado
          </h3>
          @if (enviosPorEstado().length > 0) {
            @let total = sumTotales(enviosPorEstado());
            <div class="flex flex-col items-center">
              <svg class="w-40 h-40" viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
                <circle cx="90" cy="90" r="70" fill="none" stroke="#e2e8f0" stroke-width="20"/>
                @for (e of enviosPorEstado(); track e.nombre; let i = $index) {
                  @let pct = total > 0 ? e.total / total : 0;
                  @if (pct > 0) {
                    <circle cx="90" cy="90" r="70" fill="none"
                      stroke-dasharray="440" [attr.stroke-dashoffset]="440 * (1 - pct)"
                      [attr.stroke]="colores[i % colores.length]" stroke-width="20"
                      transform-origin="90 90"
                      [attr.transform]="'rotate(' + calcularDonutOffset(enviosPorEstado(), i, total) + ' 90 90)'"
                      opacity="0.85"/>
                  }
                }
                <text x="90" y="86" text-anchor="middle" fill="#1e293b" font-size="28" font-weight="bold">{{ total }}</text>
                <text x="90" y="104" text-anchor="middle" fill="#94a3b8" font-size="10">Total</text>
              </svg>
              <div class="flex flex-wrap gap-3 mt-4 justify-center">
                @for (e of enviosPorEstado(); track e.nombre; let i = $index) {
                  <div class="flex items-center gap-1.5 text-xs text-slate-600">
                    <span class="w-2.5 h-2.5 rounded-full" [style.background]="colores[i % colores.length]"></span>
                    {{ e.nombre }} ({{ e.total }})
                  </div>
                }
              </div>
            </div>
          } @else {
            <div class="text-center py-8">
              <svg class="w-10 h-10 mx-auto text-slate-200 mb-2" fill="none" stroke="currentColor" stroke-width="1" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"/></svg>
              <p class="text-sm text-slate-400">Sin envíos registrados</p>
            </div>
          }
        </div>

        <div class="card p-6">
          <h3 class="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-violet-500 animate-pulse"></span>
            Top Clientes
          </h3>
          @if (topClientes().length > 0) {
            <div class="space-y-2">
              @for (c of topClientes(); track c.nombre; let i = $index) {
                <div class="flex items-center justify-between p-3 rounded-xl transition-all duration-200 hover:bg-slate-50/50"
                     style="background: linear-gradient(135deg, rgba(248,250,252,0.6), rgba(255,255,255,0.3));">
                  <div class="flex items-center gap-3">
                    <div class="w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold"
                         [class.gradient-primary]="i === 0" [class.text-white]="i === 0"
                         [class.bg-slate-100]="i > 0" [class.text-slate-500]="i > 0"
                         [class.shadow-sm]="i === 0" [class.shadow-indigo-500/20]="i === 0">
                      {{ i + 1 }}
                    </div>
                    <span class="text-sm text-slate-600">{{ c.nombre }}</span>
                  </div>
                  <span class="text-xs text-slate-400 font-medium bg-slate-100 px-2 py-0.5 rounded-lg">{{ c.total }} encomiendas</span>
                </div>
              }
            </div>
          } @else {
            <div class="text-center py-8">
              <svg class="w-10 h-10 mx-auto text-slate-200 mb-2" fill="none" stroke="currentColor" stroke-width="1" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>
              <p class="text-sm text-slate-400">Sin clientes destacados</p>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  kpis: KpiCard[] = [];
  enviosRecientes = signal<any[]>([]);
  seguimientosRecientes = signal<any[]>([]);
  ingresosPorMetodo = signal<any[]>([]);
  enviosPorEstado = signal<any[]>([]);
  topClientes = signal<any[]>([]);
  fecha = new Date().toLocaleDateString('es-BO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  colores = ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#ec4899'];

  maxIngreso = computed(() => Math.max(...this.ingresosPorMetodo().map(p => p.monto), 1));

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.kpis = [
      { label: 'Clientes', icon: 'users', value: '...', accent: '#6366f1', accent2: '#8b5cf6', bgLight: '#eef2ff', bgDark: '#f8faff', prefix: '' },
      { label: 'Envíos Activos', icon: 'truck', value: '...', accent: '#10b981', accent2: '#059669', bgLight: '#ecfdf5', bgDark: '#f6fef9', prefix: '' },
      { label: 'Facturas', icon: 'wallet', value: '...', accent: '#f59e0b', accent2: '#d97706', bgLight: '#fffbeb', bgDark: '#fffdf5', prefix: '' },
      { label: 'Ingresos', icon: 'cash', value: '0', accent: '#ef4444', accent2: '#dc2626', bgLight: '#fef2f2', bgDark: '#fff8f8', prefix: 'Bs ' },
    ];

    this.api.get<any>('/dashboard').subscribe({
      next: (d: any) => {
        this.kpis = this.kpis.map(k => {
          if (k.label === 'Clientes') return { ...k, value: d.totalClientes ?? '0' };
          if (k.label === 'Envíos Activos') return { ...k, value: d.totalEnvios ?? '0' };
          if (k.label === 'Facturas') return { ...k, value: d.totalFacturas ?? d.totalPagos ?? '0' };
          if (k.label === 'Ingresos') return { ...k, value: `${d.totalIngresos ?? 0}` };
          return k;
        });
      },
      error: () => { this.kpis = this.kpis.map(k => ({ ...k, value: '0' })); }
    });

    this.api.get<any[]>('/envios').subscribe({
      next: d => this.enviosRecientes.set(d.slice(-5).reverse()),
      error: () => {}
    });

    this.api.get<any[]>('/seguimientos').subscribe({
      next: d => this.seguimientosRecientes.set(d.slice(-5).reverse()),
      error: () => {}
    });

    this.api.get<any>('/reportes/ingresos').subscribe({
      next: d => this.ingresosPorMetodo.set(d),
      error: () => {}
    });

    this.api.get<any>('/reportes/envios').subscribe({
      next: d => this.enviosPorEstado.set(d),
      error: () => {}
    });

    this.api.get<any>('/reportes/clientes').subscribe({
      next: d => this.topClientes.set(d),
      error: () => {}
    });
  }

  sumTotales(arr: any[]): number {
    return arr.reduce((s: number, e: any) => s + (+e.total || 0), 0);
  }

  calcularDonutOffset(arr: any[], index: number, total: number): number {
    let offset = 0;
    for (let i = 0; i < index; i++) {
      offset += (arr[i].total / total) * 360;
    }
    return offset;
  }
}
