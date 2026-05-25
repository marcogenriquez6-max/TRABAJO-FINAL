import { Component, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmService } from '../../services/confirm.service';
import { ModalService } from '../../services/modal.service';
import { Envio } from '../../models/envio.model';
import { Sucursal } from '../../models/sucursal.model';
import { Encomienda } from '../../models/encomienda.model';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { LoadingOverlayComponent } from '../../components/loading/loading-overlay.component';

@Component({
  selector: 'app-envios',
  standalone: true,
  imports: [FormsModule, PaginationComponent, LoadingOverlayComponent],
  template: `
    <div class="animate-fade-in">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Envíos</h1>
          <p class="text-sm text-slate-500 mt-1">Gestión de envíos y seguimiento</p>
        </div>
        <button (click)="abrirModal()" class="btn-primary">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
          Nuevo Envío
        </button>
      </div>

      <div class="glass-card p-0 overflow-hidden relative">
        <app-loading [isLoading]="isLoading()" message="Cargando envíos..." />
        <div class="p-4 border-b border-slate-100">
          <div class="flex items-center gap-3">
            <div class="relative flex-1 max-w-md">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>
              <input [(ngModel)]="search" (input)="filtrar()" class="input pl-10" placeholder="Buscar por código, origen o destino...">
            </div>
            <span class="text-xs text-slate-400 font-medium">{{ filtered().length }} registros</span>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Encomienda</th><th>Origen</th><th>Destino</th><th>Costo</th><th>Estado</th><th class="text-right">Acciones</th></tr>
            </thead>
            <tbody>
              @for (item of currentPage(); track item.id) {
                <tr>
                  <td><span class="font-mono text-xs text-slate-500">#{{ item.id }}</span></td>
                  <td><span class="font-mono font-medium text-indigo-600">{{ item.encomienda?.codigo || 'N/A' }}</span></td>
                  <td><span class="text-slate-600">{{ item.sucursalOrigen?.nombre || 'N/A' }}</span></td>
                  <td><span class="text-slate-600">{{ item.sucursalDestino?.nombre || 'N/A' }}</span></td>
                  <td><span class="font-medium text-slate-700 tabular-nums">Bs {{ item.costo }}</span></td>
                  <td>
                    <span class="badge" [class.badge-info]="item.estado?.nombre === 'Registrado'"
                          [class.badge-warning]="item.estado?.nombre === 'En tránsito' || item.estado?.nombre === 'En transito'"
                          [class.badge-success]="item.estado?.nombre === 'Entregado'">{{ item.estado?.nombre || 'N/A' }}</span>
                  </td>
                  <td class="text-right">
                    <div class="flex items-center justify-end gap-1">
                      <button (click)="editar(item)" class="btn-ghost btn-sm"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"/></svg></button>
                      <button (click)="confirmarEliminar(item)" class="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg></button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="text-center py-12">
                  <svg class="w-12 h-12 mx-auto text-slate-200 mb-3" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"/></svg>
                  <p class="text-sm text-slate-400">No hay envíos registrados</p>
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
            <h3 class="text-lg font-semibold text-slate-900">{{ editando() ? 'Editar' : 'Nuevo' }} Envío</h3>
            <button (click)="cerrarModal()" class="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
          </div>
          <form (ngSubmit)="guardar()" class="p-6 space-y-5" #f="ngForm">
            <div>
              <label class="label label-required">Encomienda</label>
              <select [(ngModel)]="form.encomiendaId" name="encomiendaId" #enc="ngModel" required class="select" [class.input-error]="enc.invalid && enc.touched">
                <option value="">Seleccionar...</option>
                @for (e of encomiendas(); track e.id) { <option [value]="e.id">{{ e.codigo }} — {{ e.remitente?.nombre }}</option> }
              </select>
              @if (enc.invalid && enc.touched) { <div class="error-msg"><span>Seleccione una encomienda</span></div> }
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="label label-required">Sucursal Origen</label>
                <select [(ngModel)]="form.sucursalOrigenId" name="sucursalOrigenId" #origen="ngModel" required class="select" [class.input-error]="origen.invalid && origen.touched">
                  <option value="">Seleccionar...</option>
                  @for (s of sucursales(); track s.id) { <option [value]="s.id">{{ s.nombre }} — {{ s.ciudad }}</option> }
                </select>
                @if (origen.invalid && origen.touched) { <div class="error-msg"><span>Campo obligatorio</span></div> }
              </div>
              <div>
                <label class="label label-required">Sucursal Destino</label>
                <select [(ngModel)]="form.sucursalDestinoId" name="sucursalDestinoId" #destino="ngModel" required class="select" [class.input-error]="destino.invalid && destino.touched">
                  <option value="">Seleccionar...</option>
                  @for (s of sucursales(); track s.id) { <option [value]="s.id">{{ s.nombre }} — {{ s.ciudad }}</option> }
                </select>
                @if (destino.invalid && destino.touched) { <div class="error-msg"><span>Campo obligatorio</span></div> }
              </div>
              <div>
                <label class="label label-required">Costo (Bs)</label>
                <input [(ngModel)]="form.costo" name="costo" type="number" step="0.01" #costo="ngModel" required min="0" class="input" [class.input-error]="costo.invalid && costo.touched" placeholder="0.00">
                @if (costo.invalid && costo.touched) { <div class="error-msg"><span>Ingrese un costo válido</span></div> }
              </div>
              <div>
                <label class="label">Estado</label>
                <select [(ngModel)]="form.estadoId" name="estadoId" class="select">
                  <option value="">Seleccionar...</option>
                  @for (est of estados(); track est.id) { <option [value]="est.id">{{ est.nombre }}</option> }
                </select>
              </div>
              <div class="col-span-2">
                <label class="label">Fecha Estimada de Entrega</label>
                <input [(ngModel)]="form.fechaEstimada" name="fechaEstimada" type="datetime-local" class="input">
              </div>
            </div>
            <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" (click)="cerrarModal()" class="btn-secondary">Cancelar</button>
              <button type="submit" class="btn-primary" [disabled]="f.invalid">{{ editando() ? 'Actualizar' : 'Crear' }}</button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class EnviosComponent implements OnInit {
  data = signal<Envio[]>([]);
  filtered = signal<Envio[]>([]);
  search = '';
  sucursales = signal<Sucursal[]>([]);
  encomiendas = signal<Encomienda[]>([]);
  estados = signal<any[]>([]);
  showModal = signal(false);
  editando = signal(false);
  selectedId: number | null = null;
  isLoading = signal(false);
  form: any = {};
  page = signal(1);
  pageSize = 10;

  currentPage = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));

  constructor(private api: ApiService, private notif: NotificationService, private confirm: ConfirmService, private modal: ModalService) {}

  ngOnInit() {
    this.api.get<Sucursal[]>('/sucursales').subscribe(d => this.sucursales.set(d));
    this.api.get<Encomienda[]>('/encomiendas').subscribe(d => this.encomiendas.set(d));
    this.api.get<any[]>('/estados-envio').subscribe(d => this.estados.set(d));
    this.cargar();
  }

  cargar() {
    this.isLoading.set(true);
    this.api.get<Envio[]>('/envios').subscribe({
      next: d => { this.data.set(d); this.filtered.set(d); this.isLoading.set(false); },
      error: () => { this.notif.error('Error', 'No se pudieron cargar los envíos'); this.isLoading.set(false); }
    });
  }

  setPage(p: number) { this.page.set(p); }

  filtrar() {
    const s = this.search.toLowerCase();
    this.page.set(1);
    this.filtered.set(this.data().filter(c =>
      c.encomienda?.codigo?.toLowerCase().includes(s) ||
      c.sucursalOrigen?.nombre?.toLowerCase().includes(s) ||
      c.sucursalDestino?.nombre?.toLowerCase().includes(s) ||
      String(c.costo).includes(s)
    ));
  }

  abrirModal() { this.form = { estadoId: 1 }; this.editando.set(false); this.selectedId = null; this.showModal.set(true); }
  editar(item: Envio) {
    this.form = {
      encomiendaId: item.encomiendaId,
      sucursalOrigenId: item.sucursalOrigenId,
      sucursalDestinoId: item.sucursalDestinoId,
      fechaEstimada: item.fechaEstimada,
      costo: item.costo,
    };
    this.editando.set(true);
    this.selectedId = item.id;
    this.showModal.set(true);
  }
  cerrarModal() { this.showModal.set(false); }

  guardar() {
    if (!this.form.encomiendaId || !this.form.sucursalOrigenId || !this.form.sucursalDestinoId || !this.form.costo) return;
    const obs = this.editando() && this.selectedId ? this.api.patch(`/envios/${this.selectedId}`, this.form) : this.api.post('/envios/generar', this.form);
    obs.subscribe({ next: () => { this.cargar(); this.cerrarModal(); this.notif.success(this.editando() ? 'Actualizado' : 'Creado', 'Envío guardado correctamente'); }, error: (err) => this.modal.show({ type: 'error', title: 'Error', message: err.error?.message || 'Error al guardar' }) });
  }

  confirmarEliminar(item: Envio) { this.selectedId = item.id; this.confirm.show({ title: '¿Eliminar envío?', message: `Se eliminará el envío #${item.id}.`, type: 'danger', confirmText: 'Eliminar', onConfirm: () => this.eliminar() }); }
  eliminar() { if (this.selectedId) this.api.delete(`/envios/${this.selectedId}`).subscribe({ next: () => { this.cargar(); this.notif.success('Eliminado', 'Envío eliminado'); }, error: () => this.notif.error('Error', 'No se pudo eliminar') }); }
}
