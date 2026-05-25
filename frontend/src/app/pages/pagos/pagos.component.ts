import { Component, OnInit, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmService } from '../../services/confirm.service';
import { ModalService } from '../../services/modal.service';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { LoadingOverlayComponent } from '../../components/loading/loading-overlay.component';

@Component({
  selector: 'app-pagos',
  standalone: true,
  imports: [FormsModule, DatePipe, PaginationComponent, LoadingOverlayComponent],
  template: `
    <div class="animate-fade-in">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Pagos</h1>
          <p class="text-sm text-slate-500 mt-1">Registro de pagos de envíos</p>
        </div>
        <button (click)="abrirModal()" class="btn-primary">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
          Nuevo Pago
        </button>
      </div>

      <div class="glass-card p-0 overflow-hidden relative">
        <app-loading [isLoading]="isLoading()" message="Cargando pagos..." />
        <div class="p-4 border-b border-slate-100">
          <div class="flex items-center gap-3">
            <div class="relative flex-1 max-w-md">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>
              <input [(ngModel)]="search" (input)="filtrar()" class="input pl-10" placeholder="Buscar por ID de envío, método o monto...">
            </div>
            <span class="text-xs text-slate-400 font-medium">{{ filtered().length }} registros</span>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Envío</th><th>Monto</th><th>Método</th><th>Fecha</th><th class="text-right">Acciones</th></tr>
            </thead>
            <tbody>
              @for (item of currentPage(); track item.id) {
                <tr>
                  <td><span class="font-mono text-xs text-slate-500">#{{ item.id }}</span></td>
                  <td><span class="font-mono font-medium text-indigo-600">#{{ item.envioId }}</span></td>
                  <td><span class="font-semibold text-slate-800 tabular-nums">Bs {{ item.monto }}</span></td>
                  <td>
                    <span class="badge" [class.badge-info]="item.metodo === 'Efectivo'"
                          [class.badge-success]="item.metodo === 'QR'"
                          [class.badge-warning]="item.metodo === 'Tarjeta'"
                          [class.badge]="item.metodo === 'Transferencia'">{{ item.metodo }}</span>
                  </td>
                  <td><span class="text-xs text-slate-400">{{ item.fecha | date:'dd/MM/yy HH:mm' }}</span></td>
                  <td class="text-right">
                    <div class="flex items-center justify-end gap-1">
                      <button (click)="editar(item)" class="btn-ghost btn-sm" title="Editar">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"/></svg>
                      </button>
                      <button (click)="facturar(item)" class="btn-ghost btn-sm text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50" title="Generar factura">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"/></svg>
                      </button>
                      <button (click)="confirmarEliminar(item)" class="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg></button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="text-center py-12">
                  <svg class="w-12 h-12 mx-auto text-slate-200 mb-3" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z"/></svg>
                  <p class="text-sm text-slate-400">No hay pagos registrados</p>
                </td></tr>
              }
            </tbody>
          </table>
        </div>
        @if (totalPages() > 1) {
          <app-pagination [page]="page()" [totalPages]="totalPages()" [total]="filtered().length"
                          (pageChange)="setPage($event)" />
        }
      </div>
    </div>

    @if (showModal()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4" (click)="cerrarModal()">
        <div class="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>
        <div class="relative w-full max-w-lg animate-scale-in bg-white rounded-2xl shadow-2xl shadow-black/10 max-h-[90vh] overflow-y-auto" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between p-6 border-b border-slate-100">
            <h3 class="text-lg font-semibold text-slate-900">{{ editando() ? 'Editar' : 'Nuevo' }} Pago</h3>
            <button (click)="cerrarModal()" class="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
          </div>
          <form (ngSubmit)="guardar()" class="p-6 space-y-5" #f="ngForm">
            <div>
              <label class="label label-required">ID del Envío</label>
              <input [(ngModel)]="formEnvioId" name="formEnvioId" type="number" #envio="ngModel" required min="1" class="input" [class.input-error]="envio.invalid && envio.touched" placeholder="Ej: 1">
              @if (envio.invalid && envio.touched) { <div class="error-msg"><span>Ingrese un ID de envío válido</span></div> }
            </div>
            <div>
              <label class="label label-required">Monto (Bs)</label>
              <input [(ngModel)]="form.monto" name="monto" type="number" step="0.01" #monto="ngModel" required min="0.01" class="input" [class.input-error]="monto.invalid && monto.touched" placeholder="0.00">
              @if (monto.invalid && monto.touched) { <div class="error-msg"><span>Ingrese un monto válido</span></div> }
            </div>
            <div>
              <label class="label label-required">Método de Pago</label>
              <select [(ngModel)]="form.metodo" name="metodo" #metodo="ngModel" required class="select" [class.input-error]="metodo.invalid && metodo.touched">
                <option value="">Seleccionar...</option>
                <option value="Efectivo">Efectivo</option>
                <option value="QR">QR</option>
                <option value="Tarjeta">Tarjeta</option>
                <option value="Transferencia">Transferencia</option>
              </select>
              @if (metodo.invalid && metodo.touched) { <div class="error-msg"><span>Seleccione un método de pago</span></div> }
            </div>
            <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" (click)="cerrarModal()" class="btn-secondary">Cancelar</button>
              <button type="submit" class="btn-primary" [disabled]="f.invalid">{{ editando() ? 'Actualizar' : 'Registrar' }} Pago</button>
            </div>
          </form>
        </div>
      </div>
    }

    @if (showFacturaModal()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4" (click)="cerrarFacturaModal()">
        <div class="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>
        <div class="relative w-full max-w-md animate-scale-in bg-white rounded-2xl shadow-2xl shadow-black/10" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between p-6 border-b border-slate-100">
            <h3 class="text-lg font-semibold text-slate-900">Generar Factura</h3>
            <button (click)="cerrarFacturaModal()" class="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
          </div>
          <form (ngSubmit)="generarFactura()" class="p-6 space-y-5">
            <div>
              <label class="label">Número de Factura</label>
              <input [(ngModel)]="facturaForm.numeroFactura" name="numeroFactura" class="input" placeholder="Opcional">
            </div>
            <div>
              <label class="label">NIT</label>
              <input [(ngModel)]="facturaForm.nit" name="nit" class="input" placeholder="NIT del cliente">
            </div>
            <div>
              <label class="label">Razón Social</label>
              <input [(ngModel)]="facturaForm.razonSocial" name="razonSocial" class="input" placeholder="Razón social">
            </div>
            <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" (click)="cerrarFacturaModal()" class="btn-secondary">Cancelar</button>
              <button type="submit" class="btn-primary">Generar Factura</button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class PagosComponent implements OnInit {
  data = signal<any[]>([]);
  filtered = signal<any[]>([]);
  search = '';
  showModal = signal(false);
  editando = signal(false);
  selectedId: number | null = null;
  isLoading = signal(false);
  showFacturaModal = signal(false);
  selectedPago: any = null;
  formEnvioId: number | null = null;
  form: any = {};
  facturaForm: any = {};
  page = signal(1);
  pageSize = 10;

  currentPage = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));

  constructor(private api: ApiService, private notif: NotificationService, private confirm: ConfirmService, private modal: ModalService) {}

  ngOnInit() { this.cargar(); }

  cargar() {
    this.isLoading.set(true);
    this.api.get<any[]>('/pagos').subscribe({
      next: d => { this.data.set(d); this.filtered.set(d); this.isLoading.set(false); },
      error: () => { this.notif.error('Error', 'No se pudieron cargar los pagos'); this.isLoading.set(false); }
    });
  }

  setPage(p: number) { this.page.set(p); }

  filtrar() {
    const s = this.search.toLowerCase();
    this.page.set(1);
    this.filtered.set(this.data().filter(p =>
      String(p.envioId).toLowerCase().includes(s) ||
      (p.metodo && p.metodo.toLowerCase().includes(s)) ||
      String(p.monto).toLowerCase().includes(s)
    ));
  }

  abrirModal() {
    this.form = {};
    this.formEnvioId = null;
    this.editando.set(false);
    this.selectedId = null;
    this.showModal.set(true);
  }

  editar(item: any) {
    this.form = {
      monto: item.monto,
      metodo: item.metodo,
    };
    this.formEnvioId = item.envioId;
    this.editando.set(true);
    this.selectedId = item.id;
    this.showModal.set(true);
  }

  cerrarModal() { this.showModal.set(false); }

  guardar() {
    if (!this.formEnvioId || !this.form.monto || !this.form.metodo) return;
    const obs = this.editando() && this.selectedId
      ? this.api.patch(`/pagos/${this.selectedId}`, { monto: this.form.monto, metodo: this.form.metodo })
      : this.api.post(`/pagos/envio/${this.formEnvioId}`, this.form);
    obs.subscribe({
      next: () => {
        this.cargar();
        this.cerrarModal();
        this.notif.success(this.editando() ? 'Actualizado' : 'Registrado', `Pago ${this.editando() ? 'actualizado' : 'registrado'} correctamente`);
      },
      error: (err) => this.modal.show({ type: 'error', title: 'Error', message: err.error?.message || 'Error al guardar pago' })
    });
  }

  facturar(item: any) {
    this.selectedPago = item;
    this.facturaForm = {};
    this.showFacturaModal.set(true);
  }

  cerrarFacturaModal() { this.showFacturaModal.set(false); this.selectedPago = null; }

  generarFactura() {
    if (!this.selectedPago) return;
    this.api.post(`/facturas/pago/${this.selectedPago.id}`, this.facturaForm).subscribe({
      next: () => { this.cerrarFacturaModal(); this.notif.success('Facturado', 'Factura generada exitosamente'); },
      error: (err) => this.modal.show({ type: 'error', title: 'Error', message: err.error?.message || 'Error al generar factura' })
    });
  }

  confirmarEliminar(item: any) { this.confirm.show({ title: '¿Eliminar pago?', message: 'Esta acción no se puede deshacer.', type: 'danger', confirmText: 'Eliminar', onConfirm: () => this.eliminar(item) }); }
  eliminar(item: any) { this.api.delete(`/pagos/${item.id}`).subscribe({ next: () => { this.data.update(d => d.filter(x => x.id !== item.id)); this.filtered.update(f => f.filter(x => x.id !== item.id)); this.notif.success('Eliminado', 'Pago eliminado'); }, error: () => this.notif.error('Error', 'No se pudo eliminar') }); }
}
