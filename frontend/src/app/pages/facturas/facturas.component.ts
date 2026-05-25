import { Component, OnInit, signal, computed } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmService } from '../../services/confirm.service';
import { ModalService } from '../../services/modal.service';
import { LoadingOverlayComponent } from '../../components/loading/loading-overlay.component';

@Component({
  selector: 'app-facturas',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule, LoadingOverlayComponent],
  template: `
    <div class="animate-fade-in">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Facturas</h1>
          <p class="text-sm text-slate-500 mt-1">Gestión y visualización de facturas electrónicas</p>
        </div>
        <div class="flex gap-2">
          <button (click)="cargar()" class="btn-ghost btn-sm" title="Recargar">
            <svg class="w-4 h-4" [class.animate-spin]="isLoading()" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182"/></svg>
          </button>
        </div>
      </div>

      <div class="glass-card p-0 overflow-hidden relative">
        <app-loading [isLoading]="isLoading()" message="Cargando facturas..." />
        <div class="p-4 border-b border-slate-100">
          <div class="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div class="relative flex-1 max-w-md">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>
              <input [(ngModel)]="search" (input)="filtrar()" class="input pl-10" placeholder="Buscar por NIT, razón social o N° factura...">
            </div>
            <div class="flex items-center gap-2">
              <input [(ngModel)]="fechaDesde" type="date" (change)="filtrar()" class="input text-xs py-2 w-40" placeholder="Desde">
              <span class="text-slate-300">—</span>
              <input [(ngModel)]="fechaHasta" type="date" (change)="filtrar()" class="input text-xs py-2 w-40" placeholder="Hasta">
            </div>
            <span class="text-xs text-slate-400 font-medium">{{ filtered().length }} facturas</span>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>N° Factura</th>
                <th>NIT</th>
                <th>Razón Social</th>
                <th>Cliente</th>
                <th>Monto</th>
                <th>Método</th>
                <th>Fecha</th>
                <th class="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (item of currentPage(); track item.id) {
                <tr class="cursor-pointer" (click)="verFactura(item)">
                  <td>
                    <span class="font-mono font-medium text-indigo-600 text-xs">{{ item.numeroFactura || '—' }}</span>
                  </td>
                  <td><span class="text-slate-600 text-xs font-mono">{{ item.nit || '—' }}</span></td>
                  <td><span class="text-slate-700 text-sm font-medium">{{ item.razonSocial || '—' }}</span></td>
                  <td>
                    @if (item.pago?.envio?.encomienda?.remitente) {
                      <span class="text-slate-600 text-sm">{{ item.pago.envio.encomienda.remitente.nombre }} {{ item.pago.envio.encomienda.remitente.apellido }}</span>
                    } @else {
                      <span class="text-slate-400">—</span>
                    }
                  </td>
                  <td><span class="font-semibold text-slate-800 tabular-nums">Bs {{ item.pago?.monto || 0 }}</span></td>
                  <td>
                    <span class="badge"
                      [class.badge-info]="item.pago?.metodo === 'Efectivo'"
                      [class.badge-success]="item.pago?.metodo === 'QR'"
                      [class.badge-warning]="item.pago?.metodo === 'Tarjeta'"
                      [class.badge]="item.pago?.metodo === 'Transferencia'">{{ item.pago?.metodo || '—' }}</span>
                  </td>
                  <td><span class="text-xs text-slate-400">{{ item.fecha | date:'dd/MM/yy HH:mm' }}</span></td>
                  <td class="text-right">
                    <div class="flex items-center justify-end gap-1" (click)="$event.stopPropagation()">
                      <button (click)="verFactura(item)" class="btn-ghost btn-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50" title="Ver factura">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                      </button>
                      <button (click)="confirmarEliminar(item)" class="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50" title="Eliminar">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="8" class="text-center py-12">
                    <svg class="w-14 h-14 mx-auto text-slate-200 mb-4" fill="none" stroke="currentColor" stroke-width="1" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"/></svg>
                    <p class="text-sm text-slate-400">No hay facturas registradas</p>
                    <p class="text-xs text-slate-300 mt-1">Genere una factura desde la sección Pagos</p>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        @if (totalPages() > 1) {
          <div class="flex items-center justify-between px-5 py-3 border-t border-slate-100">
            <span class="text-xs text-slate-400">Página {{ page() }} de {{ totalPages() }}</span>
            <div class="flex gap-1">
              <button (click)="setPage(page() - 1)" [disabled]="page() <= 1" class="btn-ghost btn-sm">Anterior</button>
              <button (click)="setPage(page() + 1)" [disabled]="page() >= totalPages()" class="btn-ghost btn-sm">Siguiente</button>
            </div>
          </div>
        }
      </div>
    </div>

    @if (selectedFactura()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4" (click)="cerrarPreview()">
        <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in"></div>
        <div class="relative w-full max-w-4xl animate-scale-in max-h-[95vh] overflow-y-auto" (click)="$event.stopPropagation()" id="factura-preview">
          <div class="bg-white rounded-3xl shadow-2xl shadow-slate-900/10 overflow-hidden">
            <div class="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-xl border-b border-slate-100">
              <h3 class="text-lg font-semibold text-slate-900">Vista previa de factura</h3>
              <div class="flex items-center gap-2">
                <button (click)="imprimir()" class="btn-primary btn-sm">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z"/></svg>
                  Imprimir
                </button>
                <button (click)="descargarPDF()" class="btn-secondary btn-sm">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"/></svg>
                  PDF
                </button>
                <button (click)="compartir()" class="btn-secondary btn-sm">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z"/></svg>
                  Compartir
                </button>
                <button (click)="cerrarPreview()" class="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors ml-2">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>
            </div>

            <div class="p-8 lg:p-12" id="factura-contenido">
              @let f = selectedFactura()!;
              <div class="invoice-document">
                <div class="flex justify-between items-start mb-10">
                  <div>
                    <div class="flex items-center gap-3 mb-1">
                      <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016a3.001 3.001 0 003.75.614m-16.5 0a3.004 3.004 0 01-.621-4.72L4.318 3.44A1.5 1.5 0 015.378 3h13.243a1.5 1.5 0 011.06.44l1.19 1.189a3 3 0 01-.621 4.72m-13.5 8.65h3.75a.75.75 0 00.75-.75V13.5a.75.75 0 00-.75-.75H6.75a.75.75 0 00-.75.75v3.75c0 .415.336.75.75.75z"/></svg>
                      </div>
                      <div>
                        <h2 class="text-2xl font-bold text-slate-900 tracking-tight">NovaCargo SRL</h2>
                        <p class="text-sm text-slate-500">Sistema Integral de Gestión de Encomiendas</p>
                      </div>
                    </div>
                  </div>
                  <div class="text-right">
                    <h1 class="text-3xl font-bold text-indigo-600 tracking-tight">FACTURA</h1>
                    <p class="text-xs text-slate-400 mt-1 font-mono">{{ f.numeroFactura || 'S/N' }}</p>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-8 mb-10 p-6 bg-slate-50/70 rounded-2xl border border-slate-100">
                  <div>
                    <h4 class="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2">Datos de la Empresa</h4>
                    <div class="space-y-1 text-sm">
                      <p class="font-semibold text-slate-800">NovaCargo Transportes SRL</p>
                      <p class="text-slate-500">NIT: 1024549027</p>
                      <p class="text-slate-500">Av. Principal N° 123, Santa Cruz</p>
                      <p class="text-slate-500">contacto@novacargo.bo</p>
                    </div>
                  </div>
                  <div class="text-right">
                    <h4 class="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2">Datos del Cliente</h4>
                    <div class="space-y-1 text-sm">
                      @if (f.pago?.envio?.encomienda?.remitente) {
                        <p class="font-semibold text-slate-800">{{ f.pago.envio.encomienda.remitente.nombre }} {{ f.pago.envio.encomienda.remitente.apellido }}</p>
                        @if (f.pago.envio.encomienda.remitente.email) {
                          <p class="text-slate-500">{{ f.pago.envio.encomienda.remitente.email }}</p>
                        }
                        @if (f.pago.envio.encomienda.remitente.telefono) {
                          <p class="text-slate-500">{{ f.pago.envio.encomienda.remitente.telefono }}</p>
                        }
                      } @else {
                        <p class="text-slate-400 italic">Sin datos de cliente</p>
                      }
                      @if (f.nit) { <p class="text-slate-500">NIT: {{ f.nit }}</p> }
                      @if (f.razonSocial) { <p class="text-slate-500">{{ f.razonSocial }}</p> }
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-8 mb-8">
                  <div>
                    <h4 class="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2">Sucursal Origen</h4>
                    @if (f.pago?.envio?.sucursalOrigen) {
                      <div class="text-sm space-y-0.5">
                        <p class="font-medium text-slate-700">{{ f.pago.envio.sucursalOrigen.nombre }}</p>
                        <p class="text-slate-500">{{ f.pago.envio.sucursalOrigen.direccion }}</p>
                        <p class="text-slate-500">{{ f.pago.envio.sucursalOrigen.ciudad }}</p>
                      </div>
                    } @else { <p class="text-sm text-slate-400">—</p> }
                  </div>
                  <div class="text-right">
                    <h4 class="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2">Sucursal Destino</h4>
                    @if (f.pago?.envio?.sucursalDestino) {
                      <div class="text-sm space-y-0.5">
                        <p class="font-medium text-slate-700">{{ f.pago.envio.sucursalDestino.nombre }}</p>
                        <p class="text-slate-500">{{ f.pago.envio.sucursalDestino.direccion }}</p>
                        <p class="text-slate-500">{{ f.pago.envio.sucursalDestino.ciudad }}</p>
                      </div>
                    } @else { <p class="text-sm text-slate-400">—</p> }
                  </div>
                </div>

                <div class="mb-8">
                  <h4 class="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-3">Detalle del Servicio</h4>
                  <table class="w-full text-sm">
                    <thead>
                      <tr class="border-b-2 border-slate-200">
                        <th class="text-left py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Descripción</th>
                        <th class="text-right py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Cant.</th>
                        <th class="text-right py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">P. Unit.</th>
                        <th class="text-right py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr class="border-b border-slate-100">
                        <td class="py-4">
                          <p class="font-medium text-slate-800">Servicio de envío de encomienda</p>
                          @if (f.pago?.envio?.encomienda) {
                            <p class="text-xs text-slate-400 mt-0.5">Código: {{ f.pago.envio.encomienda.codigo }} | Peso: {{ f.pago.envio.encomienda.peso }} kg</p>
                          }
                          @if (f.pago?.envio?.estado) {
                            <p class="text-xs text-slate-400">Estado: {{ f.pago.envio.estado.nombre }}</p>
                          }
                        </td>
                        <td class="text-right py-4 text-slate-600">1</td>
                        <td class="text-right py-4 text-slate-600 tabular-nums">Bs {{ f.pago?.monto || 0 }}</td>
                        <td class="text-right py-4 font-medium text-slate-800 tabular-nums">Bs {{ f.pago?.monto || 0 }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div class="flex justify-end mb-8">
                  <div class="w-72 space-y-2">
                    <div class="flex justify-between text-sm text-slate-600">
                      <span>Subtotal</span>
                      <span class="tabular-nums">Bs {{ (f.subtotal || f.pago?.monto || 0) | number:'1.2-2' }}</span>
                    </div>
                    <div class="flex justify-between text-sm text-slate-600">
                      <span>Impuesto (IVA)</span>
                      <span class="tabular-nums">Bs {{ (f.impuesto || 0) | number:'1.2-2' }}</span>
                    </div>
                    <div class="flex justify-between text-sm text-slate-600">
                      <span>Descuento</span>
                      <span class="tabular-nums text-red-500">-Bs {{ (f.descuento || 0) | number:'1.2-2' }}</span>
                    </div>
                    <div class="flex justify-between border-t-2 border-slate-200 pt-2">
                      <span class="font-bold text-slate-900 text-base">Total</span>
                      <span class="font-bold text-slate-900 text-base tabular-nums">Bs {{ (f.total || f.pago?.monto || 0) | number:'1.2-2' }}</span>
                    </div>
                  </div>
                </div>

                @if (f.observacion) {
                  <div class="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
                    <span class="font-semibold">Observación:</span> {{ f.observacion }}
                  </div>
                }

                @if (f.codigoQr) {
                  <div class="flex justify-center mb-6">
                    <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                      <img [src]="f.codigoQr" alt="Código QR" class="w-24 h-24">
                    </div>
                  </div>
                }

                <div class="border-t border-slate-100 pt-6 text-center text-xs text-slate-400 space-y-1">
                  <p>Gracias por confiar en NovaCargo Transportes SRL</p>
                  <p>Fecha de emisión: {{ f.fecha | date:'dd/MM/yyyy HH:mm' }} | Factura: {{ f.numeroFactura || 'S/N' }}</p>
                  <p class="text-[10px] text-slate-300">Este documento es una factura electrónica válida</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    }

  `
})
export class FacturasComponent implements OnInit {
  data = signal<any[]>([]);
  filtered = signal<any[]>([]);
  search = '';
  fechaDesde = '';
  fechaHasta = '';
  selectedFactura = signal<any>(null);
  isLoading = signal(false);
  page = signal(1);
  pageSize = 10;

  currentPage = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));

  constructor(
    private api: ApiService,
    private notif: NotificationService,
    private confirm: ConfirmService,
    private modal: ModalService
  ) {}

  ngOnInit() { this.cargar(); }

  cargar() {
    this.isLoading.set(true);
    this.api.get<any[]>('/facturas/all/details').subscribe({
      next: data => { this.data.set(data); this.filtrar(); this.isLoading.set(false); },
      error: () => {
        this.api.get<any[]>('/facturas').subscribe({
          next: data => { this.data.set(data); this.filtrar(); this.isLoading.set(false); },
          error: () => { this.notif.error('Error', 'No se pudieron cargar las facturas'); this.isLoading.set(false); }
        });
      }
    });
  }

  setPage(p: number) { this.page.set(p); }

  filtrar() {
    const s = this.search.toLowerCase();
    const desde = this.fechaDesde ? new Date(this.fechaDesde) : null;
    const hasta = this.fechaHasta ? new Date(this.fechaHasta + 'T23:59:59') : null;
    this.page.set(1);
    this.filtered.set(this.data().filter(f => {
      if (s && !(f.numeroFactura?.toLowerCase().includes(s) ||
          f.nit?.toLowerCase().includes(s) ||
          f.razonSocial?.toLowerCase().includes(s) ||
          f.pago?.envio?.encomienda?.remitente?.nombre?.toLowerCase().includes(s) ||
          f.pago?.envio?.encomienda?.remitente?.apellido?.toLowerCase().includes(s))) return false;
      if (desde && new Date(f.fecha) < desde) return false;
      if (hasta && new Date(f.fecha) > hasta) return false;
      return true;
    }));
  }

  async verFactura(item: any) {
    if (item.pago?.envio?.encomienda?.remitente) {
      this.selectedFactura.set(item);
      return;
    }
    try {
      const full = await this.api.get<any>(`/facturas/${item.id}`).toPromise();
      this.selectedFactura.set(full);
    } catch {
      this.selectedFactura.set(item);
    }
  }

  cerrarPreview() { this.selectedFactura.set(null); }

  imprimir() {
    window.print();
  }

  descargarPDF() {
    window.print();
  }

  compartir() {
    const f = this.selectedFactura();
    if (!f) return;
    const data = `Factura ${f.numeroFactura || 'S/N'} - NovaCargo SRL\nTotal: Bs ${f.pago?.monto || 0}\nCliente: ${f.pago?.envio?.encomienda?.remitente?.nombre || ''} ${f.pago?.envio?.encomienda?.remitente?.apellido || ''}\nFecha: ${new Date(f.fecha).toLocaleDateString()}`;
    if (navigator.share) {
      navigator.share({ title: 'Factura NovaCargo', text: data });
    } else {
      navigator.clipboard.writeText(data).then(() => this.notif.success('Copiado', 'Datos de factura copiados al portapapeles'));
    }
  }

  confirmarEliminar(item: any) {
    this.confirm.show({
      title: '¿Eliminar factura?',
      message: `Se eliminará la factura ${item.numeroFactura || 'S/N'}. Esta acción no se puede deshacer.`,
      type: 'danger',
      confirmText: 'Eliminar',
      onConfirm: () => this.eliminar(item)
    });
  }

  eliminar(item: any) {
    this.api.delete(`/facturas/${item.id}`).subscribe({
      next: () => {
        this.data.update(d => d.filter(x => x.id !== item.id));
        this.filtrar();
        this.notif.success('Eliminada', 'Factura eliminada correctamente');
      },
      error: () => this.notif.error('Error', 'No se pudo eliminar la factura')
    });
  }
}
