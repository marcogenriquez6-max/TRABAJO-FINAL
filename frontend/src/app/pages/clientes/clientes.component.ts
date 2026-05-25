import { Component, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmService } from '../../services/confirm.service';
import { ModalService } from '../../services/modal.service';
import { Cliente } from '../../models/cliente.model';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { LoadingOverlayComponent } from '../../components/loading/loading-overlay.component';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [FormsModule, PaginationComponent, LoadingOverlayComponent],
  template: `
    <div class="animate-fade-in">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Clientes</h1>
          <p class="text-sm text-slate-500 mt-1">Gestión de clientes y contactos</p>
        </div>
        <div class="flex gap-2">
          <button (click)="cargar()" class="btn-ghost btn-sm" title="Recargar">
            <svg class="w-4 h-4" [class.animate-spin]="isLoading()" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182"/></svg>
          </button>
          <button (click)="abrirModal()" class="btn-primary">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
            Nuevo Cliente
          </button>
        </div>
      </div>

      <div class="glass-card p-0 overflow-hidden relative">
        <app-loading [isLoading]="isLoading()" message="Cargando clientes..." />
        <div class="p-4 border-b border-slate-100">
          <div class="flex items-center gap-3">
            <div class="relative flex-1 max-w-md">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>
              <input [(ngModel)]="search" (input)="filtrar()" class="input pl-10" placeholder="Buscar por nombre, CI o email...">
            </div>
            <span class="text-xs text-slate-400 font-medium">{{ filtered().length }} registros</span>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>CI</th>
                <th>Nombre Completo</th>
                <th>Teléfono</th>
                <th>Email</th>
                <th class="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (item of currentPage(); track item.id) {
                <tr>
                  <td><span class="font-mono text-xs font-medium text-slate-500">{{ item.ci }}</span></td>
                  <td><span class="font-medium text-slate-800">{{ item.nombre }} {{ item.apellido }}</span></td>
                  <td><span class="text-slate-500">{{ item.telefono || '—' }}</span></td>
                  <td><span class="text-slate-500">{{ item.email || '—' }}</span></td>
                  <td class="text-right">
                    <div class="flex items-center justify-end gap-1">
                      <button (click)="editar(item)" class="btn-ghost btn-sm" title="Editar">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"/></svg>
                      </button>
                      <button (click)="confirmarEliminar(item)" class="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50" title="Eliminar">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="text-center py-12">
                    <svg class="w-12 h-12 mx-auto text-slate-200 mb-3" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>
                    <p class="text-sm text-slate-400">No hay clientes registrados</p>
                    <button (click)="abrirModal()" class="btn-primary btn-sm mt-3">Crear primer cliente</button>
                  </td>
                </tr>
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
            <h3 class="text-lg font-semibold text-slate-900">{{ editando() ? 'Editar' : 'Nuevo' }} Cliente</h3>
            <button (click)="cerrarModal()" class="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <form (ngSubmit)="guardar()" class="p-6 space-y-5" #clienteForm="ngForm">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="label label-required">CI / Documento</label>
                <input [(ngModel)]="form.ci" name="ci" #ci="ngModel" required minlength="5" maxlength="20" class="input" [class.input-error]="ci.invalid && ci.touched" placeholder="Ej: 1234567">
                @if (ci.invalid && ci.touched) {
                  <div class="error-msg">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/></svg>
                    <span>{{ ci.errors!['required'] ? 'Campo obligatorio' : 'Mínimo 5 caracteres' }}</span>
                  </div>
                }
              </div>
              <div>
                <label class="label label-required">Nombre</label>
                <input [(ngModel)]="form.nombre" name="nombre" #nombre="ngModel" required minlength="2" maxlength="100" class="input" [class.input-error]="nombre.invalid && nombre.touched" placeholder="Nombre">
                @if (nombre.invalid && nombre.touched) {
                  <div class="error-msg"><svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/></svg><span>Campo obligatorio</span></div>
                }
              </div>
              <div>
                <label class="label label-required">Apellido</label>
                <input [(ngModel)]="form.apellido" name="apellido" #apellido="ngModel" required minlength="2" maxlength="100" class="input" [class.input-error]="apellido.invalid && apellido.touched" placeholder="Apellido">
                @if (apellido.invalid && apellido.touched) {
                  <div class="error-msg"><svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/></svg><span>Campo obligatorio</span></div>
                }
              </div>
              <div>
                <label class="label">Teléfono</label>
                <input [(ngModel)]="form.telefono" name="telefono" #telefono="ngModel" pattern="^[0-9+\-\s()]{7,20}$" class="input" [class.input-error]="telefono.invalid && telefono.touched" placeholder="+591 77777777">
                @if (telefono.invalid && telefono.touched) {
                  <div class="error-msg"><svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/></svg><span>Teléfono inválido</span></div>
                }
              </div>
              <div class="col-span-2">
                <label class="label">Email</label>
                <input [(ngModel)]="form.email" name="email" #email="ngModel" type="email" pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$" class="input" [class.input-error]="email.invalid && email.touched" placeholder="correo@ejemplo.com">
                @if (email.invalid && email.touched) {
                  <div class="error-msg"><svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/></svg><span>Email inválido</span></div>
                }
              </div>
              <div class="col-span-2">
                <label class="label">Dirección</label>
                <textarea [(ngModel)]="form.direccion" name="direccion" class="input" rows="2" placeholder="Dirección completa"></textarea>
              </div>
            </div>
            <div class="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" (click)="cerrarModal()" class="btn-secondary">Cancelar</button>
              <button type="submit" class="btn-primary" [disabled]="clienteForm.invalid">{{ editando() ? 'Actualizar' : 'Crear' }}</button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class ClientesComponent implements OnInit {
  data = signal<Cliente[]>([]);
  filtered = signal<Cliente[]>([]);
  search = '';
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

  constructor(
    private api: ApiService,
    private notif: NotificationService,
    private confirm: ConfirmService,
    private modal: ModalService
  ) {}

  ngOnInit() { this.cargar(); }

  cargar() {
    this.isLoading.set(true);
    this.api.get<Cliente[]>('/clientes').subscribe({
      next: data => { this.data.set(data); this.filtered.set(data); this.isLoading.set(false); },
      error: () => { this.notif.error('Error', 'No se pudieron cargar los clientes'); this.isLoading.set(false); }
    });
  }

  setPage(p: number) { this.page.set(p); }

  filtrar() {
    const s = this.search.toLowerCase();
    this.page.set(1);
    this.filtered.set(this.data().filter(c =>
      c.nombre.toLowerCase().includes(s) ||
      c.apellido.toLowerCase().includes(s) ||
      c.ci?.toLowerCase().includes(s) ||
      c.email?.toLowerCase().includes(s)
    ));
  }

  abrirModal() {
    this.form = {};
    this.editando.set(false);
    this.selectedId = null;
    this.showModal.set(true);
  }

  editar(item: Cliente) {
    this.form = {
      ci: item.ci,
      nombre: item.nombre,
      apellido: item.apellido,
      email: item.email,
      telefono: item.telefono,
      direccion: item.direccion,
    };
    this.editando.set(true);
    this.selectedId = item.id;
    this.showModal.set(true);
  }

  cerrarModal() { this.showModal.set(false); }

  guardar() {
    if (!this.form.ci || !this.form.nombre || !this.form.apellido) return;
    const obs = this.editando() && this.selectedId
      ? this.api.patch(`/clientes/${this.selectedId}`, this.form)
      : this.api.post('/clientes', this.form);
    obs.subscribe({
      next: () => {
        this.cargar();
        this.cerrarModal();
        this.notif.success(this.editando() ? 'Actualizado' : 'Creado', `Cliente ${this.editando() ? 'actualizado' : 'creado'} correctamente`);
      },
      error: (err) => this.modal.show({
        type: 'error',
        title: 'Error',
        message: err.error?.message || 'No se pudo guardar el cliente'
      })
    });
  }

  confirmarEliminar(item: Cliente) {
    this.selectedId = item.id;
    this.confirm.show({
      title: '¿Eliminar cliente?',
      message: `Se eliminará a ${item.nombre} ${item.apellido}. Esta acción no se puede deshacer.`,
      type: 'danger',
      confirmText: 'Eliminar',
      onConfirm: () => this.eliminar()
    });
  }

  eliminar() {
    if (this.selectedId) {
      this.api.delete(`/clientes/${this.selectedId}`).subscribe({
        next: () => {
          this.cargar();
          this.notif.success('Eliminado', 'Cliente eliminado correctamente');
        },
        error: (err) => this.notif.error('Error', err.error?.message || 'No se pudo eliminar el cliente')
      });
    }
  }
}
