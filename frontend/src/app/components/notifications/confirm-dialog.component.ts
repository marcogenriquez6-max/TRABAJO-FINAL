import { Component, effect, HostListener } from '@angular/core';
import { ConfirmService } from '../../services/confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (confirm.dialog(); as d) {
      <div class="fixed inset-0 z-[9999] flex items-center justify-center p-4" (click)="confirm.close()">
        <div class="absolute inset-0 bg-black/40 backdrop-blur-md animate-fade-in"></div>
        <div class="relative w-full max-w-sm animate-scale-in"
             style="background: linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,255,255,0.98));
                    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
                    border-radius: 24px; border: 1px solid rgba(255,255,255,0.6);
                    box-shadow: 0 24px 48px -12px rgba(0,0,0,0.15), 0 8px 24px rgba(0,0,0,0.05), 0 1px 3px rgba(0,0,0,0.02);"
             (click)="$event.stopPropagation()">
          <div class="p-8 text-center">
            <div class="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-5 shadow-lg"
                 [class.shadow-red-500/15]="d.type === 'danger'"
                 [class.shadow-amber-500/15]="d.type === 'warning'"
                 [class.shadow-indigo-500/15]="d.type === 'info' || !d.type">
              <div class="w-full h-full rounded-2xl flex items-center justify-center"
                   [class.gradient-danger]="d.type === 'danger'"
                   [class.gradient-warning]="d.type === 'warning'"
                   [class.gradient-primary]="d.type === 'info' || !d.type">
                @if (d.type === 'danger') {
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>
                } @else {
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/></svg>
                }
              </div>
            </div>
            <h3 class="text-lg font-semibold text-slate-900 mb-2">{{ d.title }}</h3>
            <p class="text-sm text-slate-500 mb-7 leading-relaxed">{{ d.message }}</p>
            <div class="flex justify-center gap-3">
              <button (click)="confirm.close()"
                      class="flex-1 py-3 px-5 rounded-2xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200/80 transition-all duration-200 active:scale-[0.98]">
                {{ d.cancelText || 'Cancelar' }}
              </button>
              <button (click)="d.onConfirm(); confirm.close()"
                      class="flex-1 py-3 px-5 rounded-2xl text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98] shadow-lg"
                      [class.gradient-danger]="d.type === 'danger'"
                      [class.gradient-primary]="d.type !== 'danger'"
                      [class.shadow-red-500/20]="d.type === 'danger'"
                      [class.shadow-indigo-500/20]="d.type !== 'danger'">
                {{ d.confirmText || 'Confirmar' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmDialogComponent {
  constructor(public confirm: ConfirmService) {
    effect(() => {
      document.body.style.overflow = confirm.dialog() ? 'hidden' : '';
    });
  }

  @HostListener('document:keydown.escape')
  onEscape() { if (this.confirm.dialog()) this.confirm.close(); }

  @HostListener('document:keydown.enter')
  onEnter() {
    const d = this.confirm.dialog();
    if (d) { d.onConfirm(); this.confirm.close(); }
  }
}
