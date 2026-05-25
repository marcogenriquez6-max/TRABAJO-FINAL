import { Component, OnInit, signal, computed } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  template: `
    <div class="space-y-6 animate-fade-in" id="reportes-contenido">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Reportes</h1>
          <p class="text-sm text-slate-500 mt-1">Estadísticas, métricas y análisis del sistema</p>
        </div>
        <div class="flex gap-2">
          <button (click)="imprimir()" class="btn-ghost btn-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z"/></svg>
            Imprimir
          </button>
          <button (click)="exportarExcel()" class="btn-secondary btn-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"/></svg>
            CSV
          </button>
          <button (click)="generarPDF()" class="btn-primary btn-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"/></svg>
            PDF
          </button>
        </div>
      </div>

      <div class="flex flex-wrap gap-3 print-hide">
        <div class="relative">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"/></svg>
          <input [(ngModel)]="fechaDesde" type="date" class="input pl-10 py-2 text-xs w-40" placeholder="Desde">
        </div>
        <span class="text-slate-300 self-center">—</span>
        <div class="relative">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"/></svg>
          <input [(ngModel)]="fechaHasta" type="date" class="input pl-10 py-2 text-xs w-40" placeholder="Hasta">
        </div>
        <button (click)="filtrar()" class="btn-primary btn-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z"/></svg>
          Filtrar
        </button>
        <button (click)="limpiarFiltros()" class="btn-ghost btn-sm">Limpiar</button>
        @if (fechaDesde || fechaHasta) {
          <span class="text-xs text-slate-400 self-center">Filtro activo</span>
        }
      </div>

      <div class="report-document">
        <div class="report-header print-only">
          <h1 class="text-xl font-bold text-slate-900">Reporte de Gestión - SISENC</h1>
          <p class="text-sm text-slate-500">Sistema Integral de Encomiendas | {{ hoy }}</p>
          @if (fechaDesde || fechaHasta) {
            <p class="text-xs text-slate-400">Período: {{ fechaDesde || '—' }} a {{ fechaHasta || '—' }}</p>
          }
          <hr class="my-4 border-slate-200">
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div class="kpi-card" style="--kpi-bg-1: #eef2ff; --kpi-bg-2: #e0e7ff; --kpi-accent: #6366f1; --kpi-accent-2: #8b5cf6;">
            <div class="flex items-start justify-between mb-3">
              <div>
                <p class="text-xs font-medium text-indigo-500 uppercase tracking-wider">Ingresos Totales</p>
                <p class="kpi-value text-indigo-600 mt-1">Bs {{ totalIngresos | number:'1.2-2' }}</p>
              </div>
              <div class="kpi-icon bg-gradient-to-br from-indigo-500 to-violet-600">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
            </div>
            <div class="flex items-center gap-3 text-xs">
              <span class="text-indigo-400">{{ totalPagos }} pagos</span>
              <span class="text-slate-200">•</span>
              <span class="text-indigo-400">{{ totalEncomiendas }} encomiendas</span>
            </div>
          </div>
          <div class="kpi-card" style="--kpi-bg-1: #f0fdf4; --kpi-bg-2: #dcfce7; --kpi-accent: #10b981; --kpi-accent-2: #059669;">
            <div class="flex items-start justify-between mb-3">
              <div>
                <p class="text-xs font-medium text-emerald-500 uppercase tracking-wider">Total Clientes</p>
                <p class="kpi-value text-emerald-600" [textContent]="totalClientes"></p>
              </div>
              <div class="kpi-icon bg-gradient-to-br from-emerald-500 to-teal-600">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>
              </div>
            </div>
            <div class="flex items-center gap-3 text-xs">
              <span class="text-emerald-400">{{ totalEnvios }} envíos</span>
              <span class="text-slate-200">•</span>
              <span class="text-emerald-400">Activos</span>
            </div>
          </div>
          <div class="kpi-card" style="--kpi-bg-1: #fefce8; --kpi-bg-2: #fef9c3; --kpi-accent: #eab308; --kpi-accent-2: #d97706;">
            <div class="flex items-start justify-between mb-3">
              <div>
                <p class="text-xs font-medium text-amber-500 uppercase tracking-wider">Total Envíos</p>
                <p class="kpi-value text-amber-600" [textContent]="totalEnvios"></p>
              </div>
              <div class="kpi-icon bg-gradient-to-br from-amber-500 to-orange-600">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"/></svg>
              </div>
            </div>
            <div class="flex items-center gap-3 text-xs">
              <span class="text-amber-400">{{ totalEncomiendas }} encomiendas</span>
              <span class="text-slate-200">•</span>
              <span class="text-amber-400">En tránsito</span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="glass-card print-break-inside">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h3 class="font-semibold text-slate-900">Top Clientes</h3>
                <p class="text-xs text-slate-400 mt-0.5">Clientes con más encomiendas</p>
              </div>
              <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg">
                <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"/></svg>
              </div>
            </div>
            <div class="space-y-3">
              @for (c of topClientes(); track c.id || c.nombre; let i = $index) {
                <div class="flex items-center justify-between p-3 bg-slate-50/80 rounded-xl hover:bg-slate-100/50 transition-all duration-200">
                  <div class="flex items-center gap-3">
                    <div class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
                         [class.bg-amber-100]="i === 0" [class.text-amber-700]="i === 0"
                         [class.bg-slate-100]="i > 0" [class.text-slate-500]="i > 0"
                         [class.ring-2]="i === 0" [class.ring-amber-200]="i === 0">{{ i + 1 }}</div>
                    <span class="text-sm text-slate-700 font-medium">{{ c.nombre }} {{ c.apellido || '' }}</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <div class="h-1.5 w-16 bg-slate-100 rounded-full overflow-hidden">
                      <div class="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-700 ease-out-expo"
                           [style.width.%]="maxClientes() > 0 ? (c.total / maxClientes() * 100) : 0"></div>
                    </div>
                    <span class="text-sm font-semibold text-slate-800 w-8 text-right tabular-nums">{{ c.total }}</span>
                  </div>
                </div>
              } @empty {
                <div class="text-center py-8">
                  <svg class="w-10 h-10 mx-auto text-slate-200 mb-2" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>
                  <p class="text-sm text-slate-400">Sin datos</p>
                </div>
              }
            </div>
          </div>

          <div class="glass-card print-break-inside">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h3 class="font-semibold text-slate-900">Ingresos por Método de Pago</h3>
                <p class="text-xs text-slate-400 mt-0.5">Distribución de ingresos</p>
              </div>
              <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
                <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z"/></svg>
              </div>
            </div>
            @let totalPagosMonto = pagos().reduce((sum, p) => sum + (+p.monto), 0);
            <div class="space-y-4">
              @for (p of pagos(); track p.metodo) {
                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <span class="text-sm text-slate-700 font-medium">{{ p.metodo }}</span>
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-semibold text-slate-800 tabular-nums">Bs {{ p.monto }}</span>
                      <span class="text-xs text-slate-400">({{ p.cantidad }})</span>
                    </div>
                  </div>
                  <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div class="h-full rounded-full transition-all duration-1000 ease-out-expo"
                         [style.width.%]="totalPagosMonto > 0 ? (p.monto / totalPagosMonto * 100) : 0"
                         [class.bg-gradient-to-r]="true"
                         [class.from-emerald-400]="p.metodo === 'Efectivo'"
                         [class.to-emerald-500]="p.metodo === 'Efectivo'"
                         [class.from-indigo-400]="p.metodo === 'QR'"
                         [class.to-indigo-500]="p.metodo === 'QR'"
                         [class.from-amber-400]="p.metodo === 'Tarjeta'"
                         [class.to-amber-500]="p.metodo === 'Tarjeta'"
                         [class.from-violet-400]="p.metodo === 'Transferencia'"
                         [class.to-violet-500]="p.metodo === 'Transferencia'"></div>
                  </div>
                </div>
              } @empty {
                <div class="text-center py-8">
                  <svg class="w-10 h-10 mx-auto text-slate-200 mb-2" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  <p class="text-sm text-slate-400">Sin datos de ingresos</p>
                </div>
              }
            </div>
            @if (pagos().length > 0) {
              <div class="mt-6 pt-4 border-t border-slate-100">
                <div class="flex items-center justify-between">
                  <span class="text-sm font-semibold text-slate-700">Total Ingresos</span>
                  <span class="text-lg font-bold text-slate-900 tabular-nums">Bs {{ totalPagosMonto }}</span>
                </div>
              </div>
            }
          </div>

          <div class="glass-card print-break-inside">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h3 class="font-semibold text-slate-900">Envíos por Estado</h3>
                <p class="text-xs text-slate-400 mt-0.5">Distribución de estados</p>
              </div>
              <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg">
                <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"/></svg>
              </div>
            </div>
            @let totalEnviosEstado = enviosPorEstado().reduce((sum, e) => sum + (+e.total), 0);
            <div class="flex flex-col gap-4">
              <div class="space-y-2">
                @for (e of enviosPorEstado(); track e.nombre; let i = $index) {
                  <div class="flex items-center justify-between px-3 py-2 bg-slate-50/80 rounded-xl">
                    <div class="flex items-center gap-2">
                      <span class="w-2.5 h-2.5 rounded-full"
                            [class.bg-indigo-500]="e.nombre === 'Registrado'"
                            [class.bg-blue-500]="e.nombre === 'Recibido'"
                            [class.bg-cyan-500]="e.nombre === 'En revisión'"
                            [class.bg-amber-500]="e.nombre === 'En tránsito'"
                            [class.bg-violet-500]="e.nombre === 'En sucursal'"
                            [class.bg-rose-500]="e.nombre === 'En reparto'"
                            [class.bg-emerald-500]="e.nombre === 'Entregado'"></span>
                      <span class="text-sm text-slate-700">{{ e.nombre }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="badge font-semibold"
                            [class.badge-info]="e.nombre === 'Registrado'"
                            [class.badge-warning]="e.nombre !== 'Registrado' && e.nombre !== 'Entregado'"
                            [class.badge-success]="e.nombre === 'Entregado'">{{ e.total }}</span>
                      <span class="text-xs text-slate-400 w-10 text-right">{{ totalEnviosEstado > 0 ? (e.total / totalEnviosEstado * 100).toFixed(0) : 0 }}%</span>
                    </div>
                  </div>
                } @empty {
                  <div class="text-center py-8">
                    <svg class="w-10 h-10 mx-auto text-slate-200 mb-2" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"/></svg>
                    <p class="text-sm text-slate-400">Sin datos de envíos</p>
                  </div>
                }
              </div>
            </div>
          </div>

          <div class="glass-card print-break-inside">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h3 class="font-semibold text-slate-900">Resumen General</h3>
                <p class="text-xs text-slate-400 mt-0.5">Indicadores clave del sistema</p>
              </div>
              <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg">
                <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"/></svg>
              </div>
            </div>
            @if (isLoadingReportes) {
              <div class="space-y-4">
                @for (i of [1,2,3,4]; track i) { <div class="skeleton-md w-full"></div> }
              </div>
            } @else {
              <div class="grid grid-cols-2 gap-4">
                <div class="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-indigo-100/50 border border-indigo-100">
                  <div class="flex items-center gap-2 mb-2">
                    <div class="w-2 h-2 rounded-full bg-indigo-500"></div>
                    <span class="text-[10px] font-semibold uppercase tracking-wider text-indigo-500">Clientes</span>
                  </div>
                  <p class="text-2xl font-bold text-indigo-700 tabular-nums">{{ totalClientes }}</p>
                </div>
                <div class="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-100">
                  <div class="flex items-center gap-2 mb-2">
                    <div class="w-2 h-2 rounded-full bg-emerald-500"></div>
                    <span class="text-[10px] font-semibold uppercase tracking-wider text-emerald-500">Envíos</span>
                  </div>
                  <p class="text-2xl font-bold text-emerald-700 tabular-nums">{{ totalEnvios }}</p>
                </div>
                <div class="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-amber-100/50 border border-amber-100">
                  <div class="flex items-center gap-2 mb-2">
                    <div class="w-2 h-2 rounded-full bg-amber-500"></div>
                    <span class="text-[10px] font-semibold uppercase tracking-wider text-amber-500">Pagos</span>
                  </div>
                  <p class="text-2xl font-bold text-amber-700 tabular-nums">{{ totalPagos }}</p>
                </div>
                <div class="p-4 rounded-2xl bg-gradient-to-br from-violet-50 to-violet-100/50 border border-violet-100">
                  <div class="flex items-center gap-2 mb-2">
                    <div class="w-2 h-2 rounded-full bg-violet-500"></div>
                    <span class="text-[10px] font-semibold uppercase tracking-wider text-violet-500">Encomiendas</span>
                  </div>
                  <p class="text-2xl font-bold text-violet-700 tabular-nums">{{ totalEncomiendas }}</p>
                </div>
              </div>
              <div class="mt-4 p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-100">
                <div class="flex items-center justify-between">
                  <div>
                    <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Ingresos Totales</p>
                    <p class="text-3xl font-bold text-slate-900 tabular-nums mt-1">Bs {{ totalIngresos | number:'1.2-2' }}</p>
                  </div>
                  <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center shadow-lg">
                    <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class ReportesComponent implements OnInit {
  topClientes = signal<any[]>([]);
  pagos = signal<any[]>([]);
  enviosPorEstado = signal<any[]>([]);
  totalIngresos = 0;
  totalClientes = 0;
  totalEnvios = 0;
  totalPagos = 0;
  totalEncomiendas = 0;
  isLoadingReportes = false;
  fechaDesde = '';
  fechaHasta = '';
  hoy = new Date().toLocaleDateString('es-BO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  maxClientes = computed(() => {
    const tops = this.topClientes();
    return tops.length > 0 ? Math.max(...tops.map(c => Number(c.total))) : 0;
  });

  constructor(private api: ApiService, private notif: NotificationService) {}

  ngOnInit() { this.cargarDatos(); }

  cargarDatos() {
    this.isLoadingReportes = true;
    this.api.get<any>('/reportes/resumen').subscribe({
      next: (d) => {
        this.totalClientes = d.totalClientes || 0;
        this.totalEnvios = d.totalEnvios || 0;
        this.totalIngresos = d.totalIngresos || 0;
        this.totalPagos = d.totalPagos || 0;
        this.totalEncomiendas = d.totalEncomiendas || 0;
        this.isLoadingReportes = false;
      },
      error: () => { this.isLoadingReportes = false; }
    });

    this.api.get<any[]>('/reportes/ingresos').subscribe({
      next: d => this.pagos.set(d),
      error: () => {}
    });

    this.api.get<any[]>('/reportes/envios').subscribe({
      next: d => this.enviosPorEstado.set(d),
      error: () => {}
    });

    this.api.get<any[]>('/reportes/clientes').subscribe({
      next: d => this.topClientes.set(d),
      error: () => {}
    });
  }

  filtrar() {
    this.cargarDatos();
    this.notif.info('Filtrado', 'Reportes actualizados con los filtros aplicados');
  }

  limpiarFiltros() {
    this.fechaDesde = '';
    this.fechaHasta = '';
    this.cargarDatos();
  }

  imprimir() {
    window.print();
  }

  generarPDF() {
    window.print();
  }

  exportarExcel() {
    const filas: string[] = [];
    filas.push('Reporte de Gestión - SISENC');
    filas.push(`Generado: ${this.hoy}`);
    if (this.fechaDesde || this.fechaHasta) filas.push(`Período: ${this.fechaDesde || '—'} a ${this.fechaHasta || '—'}`);
    filas.push('');
    filas.push('RESUMEN GENERAL');
    filas.push('Indicador,Valor');
    filas.push(`Ingresos Totales,${this.totalIngresos}`);
    filas.push(`Total Clientes,${this.totalClientes}`);
    filas.push(`Total Envíos,${this.totalEnvios}`);
    filas.push(`Total Pagos,${this.totalPagos}`);
    filas.push(`Total Encomiendas,${this.totalEncomiendas}`);
    filas.push('');
    filas.push('INGRESOS POR MÉTODO DE PAGO');
    filas.push('Método,Monto,Cantidad');
    for (const p of this.pagos()) {
      filas.push(`${p.metodo},${p.monto},${p.cantidad}`);
    }
    filas.push('');
    filas.push('ENVÍOS POR ESTADO');
    filas.push('Estado,Total');
    for (const e of this.enviosPorEstado()) {
      filas.push(`${e.nombre},${e.total}`);
    }
    filas.push('');
    filas.push('TOP CLIENTES');
    filas.push('#-Posición,Nombre Completo,Total-Encomiendas');
    for (const [i, c] of this.topClientes().entries()) {
      filas.push(`${i + 1},${c.nombre} ${c.apellido || ''},${c.total}`);
    }

    const csv = filas.join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reporte_sistenc_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    this.notif.success('Exportado', 'Reporte exportado como CSV');
  }
}
