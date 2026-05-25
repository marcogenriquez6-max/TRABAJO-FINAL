import { Component, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmService } from '../../services/confirm.service';
import { ModalService } from '../../services/modal.service';
import { Usuario } from '../../models/usuario.model';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { LoadingOverlayComponent } from '../../components/loading/loading-overlay.component';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [FormsModule, PaginationComponent, LoadingOverlayComponent],
  template: `
    <div class="animate-fade-in">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Usuarios</h1>
          <p class="text-sm text-slate-500 mt-1">Administración de usuarios del sistema</p>
        </div>
        <div class="flex gap-2">
          <button (click)="cargar()" class="btn-ghost btn-sm" title="Recargar">
            <svg class="w-4 h-4" [class.animate-spin]="isLoading()" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182"/></svg>
          </button>
          <button (click)="abrirModal()" class="btn-primary">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
            Nuevo Usuario
          </button>
        </div>
      </div>

      <div class="glass-card p-0 overflow-hidden relative">
        <app-loading [isLoading]="isLoading()" message="Cargando usuarios..." />
        <div class="p-4 border-b border-slate-100">
          <div class="flex items-center gap-3">
            <div class="relative flex-1 max-w-md">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>
              <input [(ngModel)]="search" (input)="filtrar()" class="input pl-10" placeholder="Buscar por usuario o rol...">
            </div>
            <span class="text-xs text-slate-400 font-medium">{{ filtered().length }} registros</span>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Usuario</th><th>Rol</th><th>Estado</th><th class="text-right">Acciones</th></tr>
            </thead>
            <tbody>
              @for (item of currentPage(); track item.id) {
                <tr>
                  <td><span class="font-medium text-slate-800">{{ item.nombre_usuario }}</span></td>
                  <td>
                    <span class="badge" [class.badge-info]="item.rol === 'admin'"
                          [class.badge-success]="item.rol === 'operador'">{{ item.rol === 'admin' ? 'Administrador' : 'Operador' }}</span>
                  </td>
                  <td>
                    <span class="badge" [class.badge-success]="item.estado" [class.badge-danger]="!item.estado">
                      {{ item.estado ? 'Activo' : 'Inactivo' }}
                    </span>
                  </td>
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
                <tr><td colspan="4" class="text-center py-12">
                  <svg class="w-12 h-12 mx-auto text-slate-200 mb-3" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/></svg>
                  <p class="text-sm text-slate-400">No hay usuarios registrados</p>
                  <button (click)="abrirModal()" class="btn-primary btn-sm mt-3">Crear primer usuario</button>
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
        <div class="relative w-full max-w-md animate-scale-in bg-white rounded-2xl shadow-2xl shadow-black/10" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between p-6 border-b border-slate-100">
            <h3 class="text-lg font-semibold text-slate-900">{{ editando() ? 'Editando' : 'Nuevo' }} Usuario</h3>
            <button (click)="cerrarModal()" class="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
          </div>
          <form (ngSubmit)="guardar()" class="p-6 space-y-5" #f="ngForm">
            <div>
              <label class="label label-required">Nombre de Usuario</label>
              <input [(ngModel)]="form.nombre_usuario" name="nombre_usuario" #nombre="ngModel" required minlength="3" class="input" [class.input-error]="nombre.invalid && nombre.touched" placeholder="ej: usuario1">
              @if (nombre.invalid && nombre.touched) { <div class="error-msg"><span>Mínimo 3 caracteres</span></div> }
            </div>
            <div>
              <label class="label" [class.label-required]="!editando()">Contraseña</label>
              <input [(ngModel)]="form.password" name="password" type="password" #pass="ngModel" [required]="!editando()" minlength="4" class="input" [class.input-error]="pass.invalid && pass.touched" [placeholder]="editando() ? 'Dejar vacío para no cambiar' : '••••••'">
              @if (pass.invalid && pass.touched) { <div class="error-msg"><span>Mínimo 4 caracteres</span></div> }
            </div>
            <div>
              <label class="label label-required">Rol</label>
              <select [(ngModel)]="form.rol" name="rol" required class="select">
                <option value="operador">Operador</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <div>
              <label class="label label-required">Estado</label>
              <select [(ngModel)]="form.estado" name="estado" required class="select">
                <option [ngValue]="true">Activo</option>
                <option [ngValue]="false">Inactivo</option>
              </select>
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
export class UsuariosComponent implements OnInit {
  data = signal<Usuario[]>([]);
  filtered = signal<Usuario[]>([]);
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

  constructor(private api: ApiService, private notif: NotificationService, private confirm: ConfirmService, private modal: ModalService) {}

  ngOnInit() { this.cargar(); }

  cargar() {
    this.isLoading.set(true);
    this.api.get<Usuario[]>('/usuarios').subscribe({
      next: data => { this.data.set(data); this.filtered.set(data); this.isLoading.set(false); },
      error: () => { this.notif.error('Error', 'No se pudieron cargar los usuarios'); this.isLoading.set(false); }
    });
  }

  setPage(p: number) { this.page.set(p); }

  filtrar() {
    const s = this.search.toLowerCase();
    this.page.set(1);
    this.filtered.set(this.data().filter(u =>
      u.nombre_usuario.toLowerCase().includes(s) ||
      u.rol.toLowerCase().includes(s)
    ));
  }

  abrirModal() {
    this.form = { rol: 'operador', estado: true };
    this.editando.set(false);
    this.selectedId = null;
    this.showModal.set(true);
  }

  editar(item: Usuario) {
    this.form = {
      nombre_usuario: item.nombre_usuario,
      password: '',
      rol: item.rol,
      estado: item.estado,
    };
    this.editando.set(true);
    this.selectedId = item.id;
    this.showModal.set(true);
  }

  cerrarModal() { this.showModal.set(false); }

  guardar() {
    if (!this.form.nombre_usuario) return;
    if (!this.editando() && !this.form.password) return;

    const body = { ...this.form };
    if (this.editando() && !body.password) delete body.password;

    const obs = this.editando() && this.selectedId
      ? this.api.patch('/usuarios/' + this.selectedId, body)
      : this.api.post('/usuarios', body);

    obs.subscribe({
      next: () => {
        this.cargar();
        this.cerrarModal();
        this.notif.success(this.editando() ? 'Actualizado' : 'Creado', `Usuario ${this.editando() ? 'actualizado' : 'creado'} correctamente`);
      },
      error: (err) => this.modal.show({ type: 'error', title: 'Error', message: err.error?.message || 'Error al guardar usuario' })
    });
  }

  confirmarEliminar(item: Usuario) {
    this.selectedId = item.id;
    this.confirm.show({ title: '¿Eliminar usuario?', message: `Se eliminará a ${item.nombre_usuario}.`, type: 'danger', confirmText: 'Eliminar', onConfirm: () => this.eliminar() });
  }

  eliminar() {
    if (this.selectedId) {
      this.api.delete(`/usuarios/${this.selectedId}`).subscribe({
        next: () => { this.cargar(); this.notif.success('Eliminado', 'Usuario eliminado correctamente'); },
        error: () => this.notif.error('Error', 'No se pudo eliminar')
      });
    }
  }
}
