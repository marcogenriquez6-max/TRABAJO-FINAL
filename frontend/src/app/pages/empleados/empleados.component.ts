import { Component, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmService } from '../../services/confirm.service';
import { ModalService } from '../../services/modal.service';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { LoadingOverlayComponent } from '../../components/loading/loading-overlay.component';
import { Empleado } from '../../models/empleado.model';
import { Sucursal } from '../../models/sucursal.model';

@Component({
  selector: 'app-empleados',
  standalone: true,
  imports: [FormsModule, PaginationComponent, LoadingOverlayComponent],
  template: `
    <div class="animate-fade-in">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Empleados</h1>
          <p class="text-sm text-slate-500 mt-1">Gestión de empleados de la empresa</p>
        </div>
        <button (click)="abrirModal()" class="btn-primary">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
          Nuevo Empleado
        </button>
      </div>

      <div class="flex items-center gap-4 mb-4">
        <div class="relative flex-1 max-w-md">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>
          <input (input)="onSearchChange($any($event.target).value)" type="text" placeholder="Buscar por nombre, cargo o sucursal..." class="input pl-10">
        </div>
        <span class="text-xs text-slate-500">{{ filteredData().length }} empleado(s)</span>
      </div>

      <div class="glass-card p-0 overflow-hidden relative">
        <app-loading [isLoading]="loading()" message="Cargando empleados..."></app-loading>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Nombre</th><th>Cargo</th><th>Sucursal</th><th>Teléfono</th><th class="text-right">Acciones</th></tr>
            </thead>
            <tbody>
              @for (item of pagedData(); track item.id) {
                <tr>
                  <td><span class="font-medium text-slate-800">{{ item.nombre }} {{ item.apellido }}</span></td>
                  <td><span class="badge-info">{{ item.cargo }}</span></td>
                  <td><span class="text-slate-600">{{ item.sucursalId ? (item.sucursal?.nombre || 'Sucursal #' + item.sucursalId) : '—' }}</span></td>
                  <td><span class="text-slate-500">{{ item.telefono || '—' }}</span></td>
                  <td class="text-right">
                    <div class="flex items-center justify-end gap-1">
                      <button (click)="editar(item)" class="btn-ghost btn-sm"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"/></svg></button>
                      <button (click)="confirmarEliminar(item)" class="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg></button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="text-center py-12">
                  <svg class="w-12 h-12 mx-auto text-slate-200 mb-3" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/></svg>
                  <p class="text-sm text-slate-400">No hay empleados registrados</p>
                </td></tr>
              }
            </tbody>
          </table>
        </div>
        <app-pagination
          [page]="currentPage()"
          [totalPages]="totalPages()"
          [total]="filteredData().length"
          (pageChange)="currentPage.set($event)"></app-pagination>
      </div>
    </div>

    @if (showModal()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4" (click)="cerrarModal()">
        <div class="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>
        <div class="relative w-full max-w-lg animate-scale-in bg-white rounded-2xl shadow-2xl shadow-black/10" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between p-6 border-b border-slate-100">
            <h3 class="text-lg font-semibold text-slate-900">{{ editando() ? 'Editar' : 'Nuevo' }} Empleado</h3>
            <button (click)="cerrarModal()" class="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
          </div>
          <form (ngSubmit)="guardar()" class="p-6 space-y-5" #f="ngForm">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="label label-required">Nombre</label>
                <input [(ngModel)]="form.nombre" name="nombre" #nombre="ngModel" required minlength="2" class="input" [class.input-error]="nombre.invalid && nombre.touched" placeholder="Nombre">
                @if (nombre.invalid && nombre.touched) { <div class="error-msg"><span>Campo obligatorio</span></div> }
              </div>
              <div>
                <label class="label label-required">Apellido</label>
                <input [(ngModel)]="form.apellido" name="apellido" #apellido="ngModel" required minlength="2" class="input" [class.input-error]="apellido.invalid && apellido.touched" placeholder="Apellido">
                @if (apellido.invalid && apellido.touched) { <div class="error-msg"><span>Campo obligatorio</span></div> }
              </div>
              <div>
                <label class="label label-required">Cargo</label>
                <input [(ngModel)]="form.cargo" name="cargo" #cargo="ngModel" required class="input" [class.input-error]="cargo.invalid && cargo.touched" placeholder="Ej: Repartidor">
                @if (cargo.invalid && cargo.touched) { <div class="error-msg"><span>Campo obligatorio</span></div> }
              </div>
              <div>
                <label class="label">Teléfono</label>
                <input [(ngModel)]="form.telefono" name="telefono" class="input" placeholder="+591 77777777">
              </div>
              <div class="col-span-2">
                <label class="label">Sucursal</label>
                <select [(ngModel)]="form.sucursalId" name="sucursalId" class="select">
                  <option value="">Sin sucursal</option>
                  @for (s of sucursales(); track s.id) { <option [value]="s.id">{{ s.nombre }} — {{ s.ciudad }}</option> }
                </select>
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
export class EmpleadosComponent implements OnInit {
  data = signal<Empleado[]>([]);
  sucursales = signal<Sucursal[]>([]);
  showModal = signal(false);
  editando = signal(false);
  selectedId: number | null = null;
  form: any = {};

  searchTerm = signal('');
  currentPage = signal(1);
  loading = signal(false);
  pageSize = 10;

  filteredData = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const items = this.data();
    if (!term) return items;
    return items.filter(item =>
      item.nombre.toLowerCase().includes(term) ||
      item.apellido.toLowerCase().includes(term) ||
      item.cargo.toLowerCase().includes(term) ||
      (item.sucursal?.nombre?.toLowerCase() || '').includes(term)
    );
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filteredData().length / this.pageSize)));

  pagedData = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredData().slice(start, start + this.pageSize);
  });

  constructor(private api: ApiService, private notif: NotificationService, private confirm: ConfirmService, private modal: ModalService) {}

  ngOnInit() { this.api.get<Sucursal[]>('/sucursales').subscribe(d => this.sucursales.set(d)); this.cargar(); }

  cargar() {
    this.loading.set(true);
    this.api.get<Empleado[]>('/empleados').subscribe({
      next: d => { this.data.set(d); this.loading.set(false); },
      error: () => { this.notif.error('Error', 'No se pudieron cargar los empleados'); this.loading.set(false); }
    });
  }

  onSearchChange(value: string) {
    this.searchTerm.set(value);
    this.currentPage.set(1);
  }

  abrirModal() { this.form = {}; this.editando.set(false); this.selectedId = null; this.showModal.set(true); }
  editar(item: Empleado) {
    this.form = {
      nombre: item.nombre,
      apellido: item.apellido,
      cargo: item.cargo,
      telefono: item.telefono,
      sucursalId: item.sucursalId,
    };
    this.editando.set(true);
    this.selectedId = item.id;
    this.showModal.set(true);
  }
  cerrarModal() { this.showModal.set(false); }

  guardar() {
    if (!this.form.nombre || !this.form.apellido || !this.form.cargo) return;
    const obs = this.editando() && this.selectedId ? this.api.patch(`/empleados/${this.selectedId}`, this.form) : this.api.post('/empleados', this.form);
    obs.subscribe({ next: () => { this.cargar(); this.cerrarModal(); this.notif.success(this.editando() ? 'Actualizado' : 'Creado', 'Empleado guardado correctamente'); }, error: (err) => this.modal.show({ type: 'error', title: 'Error', message: err.error?.message || 'Error al guardar' }) });
  }

  confirmarEliminar(item: Empleado) { this.confirm.show({ title: '¿Eliminar empleado?', message: `Se eliminará a ${item.nombre} ${item.apellido}.`, type: 'danger', confirmText: 'Eliminar', onConfirm: () => this.eliminar(item) }); }
  eliminar(item: Empleado) { this.api.delete(`/empleados/${item.id}`).subscribe({ next: () => { this.cargar(); this.notif.success('Eliminado', 'Empleado eliminado'); }, error: () => this.notif.error('Error', 'No se pudo eliminar') }); }
}
