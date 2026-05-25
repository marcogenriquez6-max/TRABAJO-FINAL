import { Component, effect, HostListener } from '@angular/core';
import { ModalService } from '../../services/modal.service';

@Component({
  selector: 'app-alert-dialog',
  standalone: true,
  template: `
    @if (modal.alert(); as a) {
      <div class="fixed inset-0 z-[9999] flex items-center justify-center p-4" (click)="modal.close()">
        <div class="absolute inset-0 bg-black/40 backdrop-blur-md animate-fade-in"></div>
        <div class="relative w-full max-w-sm animate-scale-in"
             style="background: linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,255,255,0.98));
                    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
                    border-radius: 24px; border: 1px solid rgba(255,255,255,0.6);
                    box-shadow: 0 24px 48px -12px rgba(0,0,0,0.15), 0 8px 24px rgba(0,0,0,0.05), 0 1px 3px rgba(0,0,0,0.02);"
             (click)="$event.stopPropagation()">
          <div class="p-8 text-center">
            <div class="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-5 shadow-lg"
                 [class.shadow-emerald-500/15]="a.type === 'success'"
                 [class.shadow-red-500/15]="a.type === 'error'"
                 [class.shadow-amber-500/15]="a.type === 'warning'"
                 [class.shadow-indigo-500/15]="a.type === 'info'">
              <div class="w-full h-full rounded-2xl flex items-center justify-center"
                   [class.gradient-success]="a.type === 'success'"
                   [class.gradient-danger]="a.type === 'error'"
                   [class.gradient-warning]="a.type === 'warning'"
                   [class.gradient-primary]="a.type === 'info' || !a.type">
                @if (a.type === 'success') {
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                } @else if (a.type === 'error') {
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                } @else if (a.type === 'warning') {
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>
                } @else {
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"/></svg>
                }
              </div>
            </div>
            <h3 class="text-lg font-semibold text-slate-900 mb-2">{{ a.title }}</h3>
            <p class="text-sm text-slate-500 mb-7 leading-relaxed">{{ a.message }}</p>
            <button (click)="modal.close()"
                    class="w-full py-3 rounded-2xl text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98] shadow-lg"
                    [class.gradient-primary]="a.type === 'info' || !a.type"
                    [class.gradient-success]="a.type === 'success'"
                    [class.gradient-danger]="a.type === 'error'"
                    [class.gradient-warning]="a.type === 'warning'"
                    [class.shadow-indigo-500/20]="a.type === 'info' || !a.type"
                    [class.shadow-emerald-500/20]="a.type === 'success'"
                    [class.shadow-red-500/20]="a.type === 'error'"
                    [class.shadow-amber-500/20]="a.type === 'warning'">
              {{ a.buttonText || 'Aceptar' }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class AlertDialogComponent {
  constructor(public modal: ModalService) {
    effect(() => {
      document.body.style.overflow = modal.alert() ? 'hidden' : '';
    });
  }

  @HostListener('document:keydown.escape')
  onEscape() { if (this.modal.alert()) this.modal.close(); }

  @HostListener('document:keydown.enter')
  onEnter() { if (this.modal.alert()) this.modal.close(); }
}
