import { Component, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmService } from '../../services/confirm.service';
import { ModalService } from '../../services/modal.service';
import { Sucursal } from '../../models/sucursal.model';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { LoadingOverlayComponent } from '../../components/loading/loading-overlay.component';

@Component({
  selector: 'app-sucursales',
  standalone: true,
  imports: [FormsModule, PaginationComponent, LoadingOverlayComponent],
  template: `
    <div class="animate-fade-in">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Sucursales</h1>
          <p class="text-sm text-slate-500 mt-1">Gestión de sucursales y oficinas</p>
        </div>
        <button (click)="abrirModal()" class="btn-primary">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
          Nueva Sucursal
        </button>
      </div>

      <div class="glass-card p-0 overflow-hidden relative">
        <app-loading [isLoading]="isLoading()" message="Cargando sucursales..." />
        <div class="p-4 border-b border-slate-100">
          <div class="flex items-center gap-3">
            <div class="relative flex-1 max-w-md">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>
              <input [(ngModel)]="search" (input)="filtrar()" class="input pl-10" placeholder="Buscar sucursal...">
            </div>
            <span class="text-xs text-slate-400 font-medium">{{ filtered().length }} registros</span>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Nombre</th><th>Ciudad</th><th>Dirección</th><th>Teléfono</th><th class="text-right">Acciones</th></tr>
            </thead>
            <tbody>
              @for (item of currentPage(); track item.id) {
                <tr>
                  <td><span class="font-medium text-slate-800">{{ item.nombre }}</span></td>
                  <td><span class="badge-info">{{ item.ciudad }}</span></td>
                  <td><span class="text-slate-500">{{ item.direccion }}</span></td>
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
                  <svg class="w-12 h-12 mx-auto text-slate-200 mb-3" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z"/></svg>
                  <p class="text-sm text-slate-400">No hay sucursales</p>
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
            <h3 class="text-lg font-semibold text-slate-900">{{ editando() ? 'Editar' : 'Nueva' }} Sucursal</h3>
            <button (click)="cerrarModal()" class="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
          </div>
          <form (ngSubmit)="guardar()" class="p-6 space-y-5" #f="ngForm">
            <div>
              <label class="label label-required">Nombre</label>
              <input [(ngModel)]="form.nombre" name="nombre" #nombre="ngModel" required minlength="3" class="input" [class.input-error]="nombre.invalid && nombre.touched" placeholder="Nombre de la sucursal">
              @if (nombre.invalid && nombre.touched) { <div class="error-msg"><span>Campo obligatorio (mín. 3 caracteres)</span></div> }
            </div>
            <div>
              <label class="label label-required">Ciudad</label>
              <input [(ngModel)]="form.ciudad" name="ciudad" #ciudad="ngModel" required class="input" [class.input-error]="ciudad.invalid && ciudad.touched" placeholder="Ciudad">
              @if (ciudad.invalid && ciudad.touched) { <div class="error-msg"><span>Campo obligatorio</span></div> }
            </div>
            <div>
              <label class="label label-required">Dirección</label>
              <textarea [(ngModel)]="form.direccion" name="direccion" #direccion="ngModel" required class="input" [class.input-error]="direccion.invalid && direccion.touched" rows="2" placeholder="Dirección completa"></textarea>
              @if (direccion.invalid && direccion.touched) { <div class="error-msg"><span>Campo obligatorio</span></div> }
            </div>
            <div>
              <label class="label">Teléfono</label>
              <input [(ngModel)]="form.telefono" name="telefono" class="input" placeholder="Teléfono">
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
export class SucursalesComponent implements OnInit {
  data = signal<Sucursal[]>([]);
  filtered = signal<Sucursal[]>([]);
  search = '';
  showModal = signal(false);
  editando = signal(false);
  selectedId: number | null = null;
  form: any = {};
  isLoading = signal(false);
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
    this.api.get<Sucursal[]>('/sucursales').subscribe({
      next: d => { this.data.set(d); this.filtered.set(d); this.isLoading.set(false); },
      error: () => { this.notif.error('Error', 'No se pudieron cargar las sucursales'); this.isLoading.set(false); }
    });
  }

  setPage(p: number) { this.page.set(p); }

  filtrar() { this.page.set(1); const s = this.search.toLowerCase(); this.filtered.set(this.data().filter(c => c.nombre.toLowerCase().includes(s) || c.ciudad.toLowerCase().includes(s))); }

  abrirModal() { this.form = {}; this.editando.set(false); this.selectedId = null; this.showModal.set(true); }
  editar(item: Sucursal) {
    this.form = {
      nombre: item.nombre,
      direccion: item.direccion,
      ciudad: item.ciudad,
      telefono: item.telefono,
    };
    this.editando.set(true);
    this.selectedId = item.id;
    this.showModal.set(true);
  }
  cerrarModal() { this.showModal.set(false); }

  guardar() {
    if (!this.form.nombre || !this.form.ciudad || !this.form.direccion) return;
    const obs = this.editando() && this.selectedId ? this.api.patch(`/sucursales/${this.selectedId}`, this.form) : this.api.post('/sucursales', this.form);
    obs.subscribe({ next: () => { this.cargar(); this.cerrarModal(); this.notif.success(this.editando() ? 'Actualizada' : 'Creada', `Sucursal ${this.editando() ? 'actualizada' : 'creada'} correctamente`); }, error: (err) => this.modal.show({ type: 'error', title: 'Error', message: err.error?.message || 'Error al guardar' }) });
  }

  confirmarEliminar(item: Sucursal) { this.selectedId = item.id; this.confirm.show({ title: '¿Eliminar sucursal?', message: `Se eliminará ${item.nombre}. Esta acción no se puede deshacer.`, type: 'danger', confirmText: 'Eliminar', onConfirm: () => this.eliminar() }); }

  eliminar() { if (this.selectedId) this.api.delete(`/sucursales/${this.selectedId}`).subscribe({ next: () => { this.cargar(); this.notif.success('Eliminada', 'Sucursal eliminada correctamente'); }, error: () => this.notif.error('Error', 'No se pudo eliminar la sucursal') }); }
}
