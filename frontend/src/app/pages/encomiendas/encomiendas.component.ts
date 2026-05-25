import { Component, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmService } from '../../services/confirm.service';
import { ModalService } from '../../services/modal.service';
import { Encomienda } from '../../models/encomienda.model';
import { Cliente } from '../../models/cliente.model';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { LoadingOverlayComponent } from '../../components/loading/loading-overlay.component';

@Component({
  selector: 'app-encomiendas',
  standalone: true,
  imports: [FormsModule, PaginationComponent, LoadingOverlayComponent],
  template: `
    <div class="animate-fade-in">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Encomiendas</h1>
          <p class="text-sm text-slate-500 mt-1">Registro de paquetes y mercancías</p>
        </div>
        <button (click)="abrirModal()" class="btn-primary">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
          Nueva Encomienda
        </button>
      </div>

      <div class="glass-card p-0 overflow-hidden relative">
        <app-loading [isLoading]="isLoading()" message="Cargando encomiendas..." />
        <div class="p-4 border-b border-slate-100">
          <div class="flex items-center gap-3">
            <div class="relative flex-1 max-w-md">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>
              <input [(ngModel)]="search" (input)="filtrar()" class="input pl-10" placeholder="Buscar por código...">
            </div>
            <span class="text-xs text-slate-400 font-medium">{{ filtered().length }} registros</span>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Código</th><th>Remitente</th><th>Destinatario</th><th>Peso</th><th>Valor</th><th class="text-right">Acciones</th></tr>
            </thead>
            <tbody>
              @for (item of currentPage(); track item.id) {
                <tr>
                  <td><span class="font-mono font-medium text-indigo-600">{{ item.codigo }}</span></td>
                  <td><span class="text-slate-700">{{ item.remitente?.nombre }} {{ item.remitente?.apellido }}</span></td>
                  <td><span class="text-slate-700">{{ item.destinatario?.nombre }} {{ item.destinatario?.apellido }}</span></td>
                  <td><span class="text-slate-500">{{ item.peso ? item.peso + ' kg' : '—' }}</span></td>
                  <td><span class="font-medium text-slate-700">{{ item.valorDeclarado ? 'Bs ' + item.valorDeclarado : '—' }}</span></td>
                  <td class="text-right">
                    <div class="flex items-center justify-end gap-1">
                      <button (click)="editar(item)" class="btn-ghost btn-sm"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"/></svg></button>
                      <button (click)="confirmarEliminar(item)" class="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg></button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="text-center py-12">
                  <svg class="w-12 h-12 mx-auto text-slate-200 mb-3" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"/></svg>
                  <p class="text-sm text-slate-400">No hay encomiendas registradas</p>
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
        <div class="relative w-full max-w-xl animate-scale-in bg-white rounded-2xl shadow-2xl shadow-black/10 max-h-[90vh] overflow-y-auto" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between p-6 border-b border-slate-100">
            <h3 class="text-lg font-semibold text-slate-900">{{ editando() ? 'Editar' : 'Nueva' }} Encomienda</h3>
            <button (click)="cerrarModal()" class="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
          </div>
          <form (ngSubmit)="guardar()" class="p-6 space-y-5" #f="ngForm">
            @if (editando() && selectedId) {
              <div class="flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-xl border border-indigo-100">
                <svg class="w-4 h-4 text-indigo-500 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"/></svg>
                <span class="text-sm text-indigo-700 font-medium">Código: <span class="font-mono">{{ form.codigo }}</span></span>
              </div>
            }
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="label label-required">Remitente</label>
                <select [(ngModel)]="form.remitenteId" name="remitenteId" #rem="ngModel" required class="select" [class.input-error]="rem.invalid && rem.touched">
                  <option value="">Seleccionar...</option>
                  @for (c of clientes(); track c.id) { <option [value]="c.id">{{ c.nombre }} {{ c.apellido }} ({{ c.ci }})</option> }
                </select>
                @if (rem.invalid && rem.touched) { <div class="error-msg"><span>Seleccione un remitente</span></div> }
              </div>
              <div>
                <label class="label label-required">Destinatario</label>
                <select [(ngModel)]="form.destinatarioId" name="destinatarioId" #dest="ngModel" required class="select" [class.input-error]="dest.invalid && dest.touched">
                  <option value="">Seleccionar...</option>
                  @for (c of clientes(); track c.id) { <option [value]="c.id">{{ c.nombre }} {{ c.apellido }} ({{ c.ci }})</option> }
                </select>
                @if (dest.invalid && dest.touched) { <div class="error-msg"><span>Seleccione un destinatario</span></div> }
              </div>
              <div>
                <label class="label">Peso (kg)</label>
                <input [(ngModel)]="form.peso" name="peso" type="number" step="0.01" min="0" class="input">
              </div>
              <div>
                <label class="label">Volumen</label>
                <input [(ngModel)]="form.volumen" name="volumen" type="number" step="0.01" min="0" class="input">
              </div>
              <div>
                <label class="label">Valor Declarado (Bs)</label>
                <input [(ngModel)]="form.valorDeclarado" name="valorDeclarado" type="number" step="0.01" min="0" class="input">
              </div>
              <div class="col-span-2">
                <label class="label">Descripción</label>
                <textarea [(ngModel)]="form.descripcion" name="descripcion" class="input" rows="2" placeholder="Descripción de la encomienda"></textarea>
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
export class EncomiendasComponent implements OnInit {
  data = signal<Encomienda[]>([]);
  filtered = signal<Encomienda[]>([]);
  clientes = signal<Cliente[]>([]);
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

  ngOnInit() { this.api.get<Cliente[]>('/clientes').subscribe(d => this.clientes.set(d)); this.cargar(); }

  cargar() {
    this.isLoading.set(true);
    this.api.get<Encomienda[]>('/encomiendas').subscribe({
      next: d => { this.data.set(d); this.filtered.set(d); this.isLoading.set(false); },
      error: () => { this.notif.error('Error', 'No se pudieron cargar las encomiendas'); this.isLoading.set(false); }
    });
  }

  setPage(p: number) { this.page.set(p); }

  filtrar() { this.page.set(1); const s = this.search.toLowerCase(); this.filtered.set(this.data().filter(e => e.codigo.toLowerCase().includes(s))); }

  abrirModal() { this.form = {}; this.editando.set(false); this.selectedId = null; this.showModal.set(true); }
  editar(item: Encomienda) {
    this.form = {
      codigo: item.codigo,
      remitenteId: item.remitenteId,
      destinatarioId: item.destinatarioId,
      peso: item.peso,
      volumen: item.volumen,
      valorDeclarado: item.valorDeclarado,
      descripcion: item.descripcion,
    };
    this.editando.set(true);
    this.selectedId = item.id;
    this.showModal.set(true);
  }
  cerrarModal() { this.showModal.set(false); }

  guardar() {
    if (!this.form.remitenteId || !this.form.destinatarioId) return;
    const obs = this.editando() && this.selectedId ? this.api.patch(`/encomiendas/${this.selectedId}`, this.form) : this.api.post('/encomiendas', this.form);
    obs.subscribe({ next: () => { this.cargar(); this.cerrarModal(); this.notif.success(this.editando() ? 'Actualizada' : 'Creada', 'Encomienda guardada correctamente'); }, error: (err) => this.modal.show({ type: 'error', title: 'Error', message: err.error?.message || 'Error al guardar' }) });
  }

  confirmarEliminar(item: Encomienda) { this.selectedId = item.id; this.confirm.show({ title: '¿Eliminar encomienda?', message: `Se eliminará la encomienda ${item.codigo}.`, type: 'danger', confirmText: 'Eliminar', onConfirm: () => this.eliminar() }); }

  eliminar() { if (this.selectedId) this.api.delete(`/encomiendas/${this.selectedId}`).subscribe({ next: () => { this.cargar(); this.notif.success('Eliminada', 'Encomienda eliminada'); }, error: () => this.notif.error('Error', 'No se pudo eliminar') }); }
}
