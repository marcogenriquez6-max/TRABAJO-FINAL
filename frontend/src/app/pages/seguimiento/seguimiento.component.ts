import { Component, OnInit, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmService } from '../../services/confirm.service';
import { ModalService } from '../../services/modal.service';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { LoadingOverlayComponent } from '../../components/loading/loading-overlay.component';

const ESTADOS_TIMELINE = [
  { nombre: 'Registrado', icono: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
  { nombre: 'Recibido', icono: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z' },
  { nombre: 'En revisión', icono: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15' },
  { nombre: 'En tránsito', icono: 'M13 10V3L4 14h7v7l9-11h-7z' },
  { nombre: 'En sucursal', icono: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
  { nombre: 'En reparto', icono: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4' },
  { nombre: 'Entregado', icono: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
];

@Component({
  selector: 'app-seguimiento',
  standalone: true,
  imports: [FormsModule, DatePipe, PaginationComponent, LoadingOverlayComponent],
  template: `
    <div class="animate-fade-in">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Seguimiento</h1>
          <p class="text-sm text-slate-500 mt-1">Timeline visual del estado de cada envío</p>
        </div>
        <button (click)="abrirModal()" class="btn-primary">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
          Nuevo Registro
        </button>
      </div>

      <div class="glass-card p-0 overflow-hidden relative">
        <app-loading [isLoading]="isLoading()" message="Cargando seguimientos..." />
        <div class="p-4 border-b border-slate-100">
          <div class="flex items-center gap-3">
            <div class="relative flex-1 max-w-md">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>
              <input [(ngModel)]="search" (input)="filtrar()" class="input pl-10" placeholder="Buscar por código de envío...">
            </div>
            <select [(ngModel)]="envioSeleccionadoId" (change)="seleccionarEnvio()" class="select text-sm py-2">
              <option value="">Todos los envíos</option>
              @for (e of envios(); track e.id) {
                <option [value]="e.id">#{{ e.id }} - {{ e.encomienda?.codigo || 'S/C' }}</option>
              }
            </select>
          </div>
        </div>

        @if (envioSeleccionadoId) {
          <div class="p-6">
            <div class="mb-6">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="text-lg font-semibold text-slate-900">Envío #{{ envioSeleccionadoId }}</h3>
                  @let env = envioActual();
                  @if (env?.encomienda) {
                    <p class="text-sm text-slate-500">
                      {{ env.encomienda.codigo }} — {{ env.encomienda.descripcion }}
                      <span class="mx-2">·</span> {{ env.sucursalOrigen?.ciudad || '?' }} → {{ env.sucursalDestino?.ciudad || '?' }}
                    </p>
                  }
                </div>
                @if (ultimoEstado(); as est) {
                  <span class="badge text-sm px-3 py-1.5"
                    [class.badge-info]="est === 'Registrado'"
                    [class.badge-warning]="est === 'En tránsito' || est === 'En revisión' || est === 'Recibido' || est === 'En sucursal' || est === 'En reparto'"
                    [class.badge-success]="est === 'Entregado'">{{ est }}</span>
                }
              </div>
            </div>

            <div class="timeline-container">
              @for (estado of estadosTimeline; track estado.nombre; let i = $index) {
                @let paso = timelineEstados()[i];
                @let activo = paso && paso.activo;
                @let actual = paso && paso.actual;
                <div class="timeline-item" [class.active]="activo" [class.current]="actual">
                  <div class="timeline-marker" [class.bg-indigo-500]="activo" [class.bg-slate-200]="!activo" [class.ring-4]="actual" [class.ring-indigo-200]="actual">
                    @if (activo) {
                      @if (actual) {
                        <div class="w-3 h-3 bg-white rounded-full"></div>
                      } @else {
                        <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>
                      }
                    }
                  </div>
                  <div class="timeline-content" [class.opacity-100]="activo" [class.opacity-30]="!activo">
                    <div class="flex items-center gap-2">
                      <svg class="w-4 h-4" [class.text-indigo-500]="activo" [class.text-slate-400]="!activo" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" :d="estado.icono" [attr.d]="estado.icono"/></svg>
                      <h4 class="font-medium" [class.text-indigo-700]="actual" [class.text-slate-700]="activo && !actual" [class.text-slate-400]="!activo">{{ estado.nombre }}</h4>
                      @if (paso?.registro?.ubicacion) {
                        <span class="text-xs text-slate-400 ml-1">— {{ paso.registro.ubicacion }}</span>
                      }
                    </div>
                    @if (paso?.registro?.observaciones) {
                      <p class="text-xs text-slate-500 mt-1 ml-6">{{ paso.registro.observaciones }}</p>
                    }
                    @if (paso?.registro?.fecha) {
                      <p class="text-[11px] text-slate-400 mt-0.5 ml-6">{{ paso.registro.fecha | date:'dd/MM/yy HH:mm' }}</p>
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        } @else {
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>ID</th><th>Envío</th><th>Estado</th><th>Ubicación</th><th>Observaciones</th><th>Fecha</th><th class="text-right">Acciones</th></tr>
              </thead>
              <tbody>
                @for (item of currentPage(); track item.id) {
                  <tr class="cursor-pointer" (click)="verEnvio(item)">
                    <td><span class="font-mono text-xs text-slate-500">#{{ item.id }}</span></td>
                    <td><span class="font-mono font-medium text-indigo-600">#{{ item.envioId }}</span></td>
                    <td>
                      <span class="badge text-xs"
                        [class.badge-info]="item.estado?.nombre === 'Registrado'"
                        [class.badge-warning]="item.estado?.nombre !== 'Registrado' && item.estado?.nombre !== 'Entregado'"
                        [class.badge-success]="item.estado?.nombre === 'Entregado'">{{ item.estado?.nombre || 'N/A' }}</span>
                    </td>
                    <td><span class="text-slate-600">{{ item.ubicacion || '—' }}</span></td>
                    <td><span class="text-slate-500 text-xs">{{ item.observaciones || '—' }}</span></td>
                    <td><span class="text-xs text-slate-400">{{ item.fecha | date:'dd/MM/yy HH:mm' }}</span></td>
                    <td class="text-right">
                      <div class="flex items-center justify-end gap-1">
                        <button (click)="verEnvio(item); $event.stopPropagation()" class="btn-ghost btn-sm text-indigo-600 hover:bg-indigo-50" title="Ver timeline">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5"/></svg>
                        </button>
                        <button (click)="editar(item); $event.stopPropagation()" class="btn-ghost btn-sm" title="Editar">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"/></svg>
                        </button>
                        <button (click)="confirmarEliminar(item); $event.stopPropagation()" class="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50" title="Eliminar">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="7" class="text-center py-12">
                    <svg class="w-12 h-12 mx-auto text-slate-200 mb-3" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z"/></svg>
                    <p class="text-sm text-slate-400">Sin registros de seguimiento</p>
                  </td></tr>
                }
              </tbody>
            </table>
          </div>
          @if (totalPages() > 1) {
            <app-pagination [page]="page()" [totalPages]="totalPages()" [total]="filtered().length"
                            (pageChange)="setPage($event)" />
          }
        }
      </div>
    </div>

    @if (showModal()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4" (click)="cerrarModal()">
        <div class="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>
        <div class="relative w-full max-w-lg animate-scale-in bg-white rounded-2xl shadow-2xl shadow-black/10 max-h-[90vh] overflow-y-auto" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between p-6 border-b border-slate-100">
            <h3 class="text-lg font-semibold text-slate-900">{{ editando() ? 'Editar' : 'Nuevo' }} Seguimiento</h3>
            <button (click)="cerrarModal()" class="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
          </div>
          <form (ngSubmit)="guardar()" class="p-6 space-y-5" #f="ngForm">
            <div>
              <label class="label label-required">ID del Envío</label>
              <input [(ngModel)]="form.envioId" name="envioId" type="number" #envio="ngModel" required min="1" class="input" [class.input-error]="envio.invalid && envio.touched" placeholder="Ej: 1">
              @if (envio.invalid && envio.touched) { <div class="error-msg"><span>Ingrese un ID de envío válido</span></div> }
            </div>
            <div>
              <label class="label label-required">Estado</label>
              <select [(ngModel)]="form.estadoId" name="estadoId" #estado="ngModel" required class="select" [class.input-error]="estado.invalid && estado.touched">
                <option value="">Seleccionar...</option>
                @for (e of estados(); track e.id) { <option [value]="e.id">{{ e.nombre }}</option> }
              </select>
              @if (estado.invalid && estado.touched) { <div class="error-msg"><span>Seleccione un estado</span></div> }
            </div>
            <div>
              <label class="label">Ubicación</label>
              <input [(ngModel)]="form.ubicacion" name="ubicacion" class="input" placeholder="Ciudad o ubicación actual">
            </div>
            <div>
              <label class="label">Observaciones</label>
              <textarea [(ngModel)]="form.observaciones" name="observaciones" class="input" rows="2" placeholder="Detalles del seguimiento"></textarea>
            </div>
            <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" (click)="cerrarModal()" class="btn-secondary">Cancelar</button>
              <button type="submit" class="btn-primary" [disabled]="f.invalid">{{ editando() ? 'Actualizar' : 'Registrar' }}</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .timeline-container { position: relative; padding-left: 2rem; }
    .timeline-container::before {
      content: ''; position: absolute; left: 0.875rem; top: 0; bottom: 0;
      width: 2px; background: linear-gradient(to bottom, #6366f1 0%, #a5b4fc 50%, #e2e8f0 100%);
    }
    .timeline-item { position: relative; padding-bottom: 2rem; }
    .timeline-item:last-child { padding-bottom: 0; }
    .timeline-marker {
      position: absolute; left: -2rem; top: 0.25rem;
      width: 2rem; height: 2rem; border-radius: 9999px;
      display: flex; align-items: center; justify-content: center;
      transition: all 0.3s ease; z-index: 1;
    }
    .timeline-content { transition: all 0.3s ease; padding-left: 1rem; }
  `]
})
export class SeguimientoComponent implements OnInit {
  data = signal<any[]>([]);
  filtered = signal<any[]>([]);
  envios = signal<any[]>([]);
  estados = signal<any[]>([]);
  showModal = signal(false);
  editando = signal(false);
  selectedId: number | null = null;
  isLoading = signal(false);
  search = '';
  envioSeleccionadoId: number | null = null;
  envioActual = signal<any>(null);
  seguimientosEnvio = signal<any[]>([]);
  form: any = {};
  page = signal(1);
  pageSize = 10;
  estadosTimeline = ESTADOS_TIMELINE;

  timelineEstados = computed(() => {
    const seguimientos = this.seguimientosEnvio();
    return this.estadosTimeline.map(e => {
      const registro = seguimientos.find(s => s.estado?.nombre === e.nombre);
      return { activo: !!registro, actual: registro === seguimientos[seguimientos.length - 1], registro };
    });
  });

  ultimoEstado = computed(() => {
    const segs = this.seguimientosEnvio();
    return segs.length > 0 ? segs[segs.length - 1].estado?.nombre : null;
  });

  get timelineEstadosGetter() { return this.timelineEstados; }

  currentPage = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));

  constructor(private api: ApiService, private notif: NotificationService, private confirm: ConfirmService, private modal: ModalService) {}

  ngOnInit() {
    this.api.get<any[]>('/estados-envio').subscribe(d => this.estados.set(d));
    this.api.get<any[]>('/envios').subscribe(d => this.envios.set(d));
    this.cargar();
  }

  cargar() {
    this.isLoading.set(true);
    this.api.get<any[]>('/seguimientos').subscribe({
      next: d => { this.data.set(d); this.filtered.set(d); this.isLoading.set(false); },
      error: () => { this.notif.error('Error', 'No se pudieron cargar los seguimientos'); this.isLoading.set(false); }
    });
  }

  setPage(p: number) { this.page.set(p); }

  filtrar() {
    const s = this.search.toLowerCase();
    this.page.set(1);
    this.filtered.set(this.data().filter(item =>
      String(item.envioId).includes(s) ||
      (item.ubicacion || '').toLowerCase().includes(s) ||
      (item.estado?.nombre || '').toLowerCase().includes(s)
    ));
  }

  seleccionarEnvio() {
    if (!this.envioSeleccionadoId) { this.envioActual.set(null); this.seguimientosEnvio.set([]); return; }
    const seguimientos = this.data().filter(s => s.envioId === this.envioSeleccionadoId)
      .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
    this.seguimientosEnvio.set(seguimientos);
    const env = this.envios().find(e => e.id === this.envioSeleccionadoId);
    this.envioActual.set(env || null);
    this.page.set(1);
  }

  verEnvio(item: any) {
    this.envioSeleccionadoId = item.envioId;
    this.seleccionarEnvio();
  }

  abrirModal() {
    this.form = {};
    this.editando.set(false);
    this.selectedId = null;
    this.showModal.set(true);
  }

  editar(item: any) {
    this.form = { envioId: item.envioId, estadoId: item.estadoId, ubicacion: item.ubicacion, observaciones: item.observaciones };
    this.editando.set(true);
    this.selectedId = item.id;
    this.showModal.set(true);
  }

  cerrarModal() { this.showModal.set(false); }

  guardar() {
    if (!this.form.envioId || !this.form.estadoId) return;
    const obs = this.editando() && this.selectedId
      ? this.api.patch(`/seguimientos/${this.selectedId}`, this.form)
      : this.api.post('/seguimientos', this.form);
    obs.subscribe({
      next: () => { this.cargar(); this.cerrarModal(); this.notif.success(this.editando() ? 'Actualizado' : 'Registrado', `Seguimiento ${this.editando() ? 'actualizado' : 'registrado'} correctamente`); },
      error: (err) => this.modal.show({ type: 'error', title: 'Error', message: err.error?.message || 'Error al guardar' })
    });
  }

  confirmarEliminar(item: any) { this.selectedId = item.id; this.confirm.show({ title: '¿Eliminar registro?', message: 'Esta acción no se puede deshacer.', type: 'danger', confirmText: 'Eliminar', onConfirm: () => this.eliminar() }); }

  eliminar() {
    if (this.selectedId) {
      this.api.delete(`/seguimientos/${this.selectedId}`).subscribe({
        next: () => { this.cargar(); this.notif.success('Eliminado', 'Registro eliminado'); },
        error: () => this.notif.error('Error', 'No se pudo eliminar')
      });
    }
  }
}
