import { Component } from '@angular/core';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  template: `
    <div class="fixed top-4 right-4 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      @for (n of notif.notifications(); track n.id) {
        <div [class.animate-toast-in]="!n.removing" [class.animate-toast-out]="n.removing"
             class="pointer-events-auto relative overflow-hidden rounded-2xl shadow-premium-lg border backdrop-blur-xl"
             [class.toast-success]="n.type === 'success'"
             [class.toast-error]="n.type === 'error'"
             [class.toast-warning]="n.type === 'warning'"
             [class.toast-info]="n.type === 'info'">
          <div class="flex items-start gap-3 p-4">
            <div class="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
                 [class.bg-emerald-100]="n.type === 'success'" [class.text-emerald-600]="n.type === 'success'"
                 [class.bg-red-100]="n.type === 'error'" [class.text-red-600]="n.type === 'error'"
                 [class.bg-amber-100]="n.type === 'warning'" [class.text-amber-600]="n.type === 'warning'"
                 [class.bg-indigo-100]="n.type === 'info'" [class.text-indigo-600]="n.type === 'info'">
              @switch (n.type) {
                @case ('success') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> }
                @case ('error') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> }
                @case ('warning') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg> }
                @case ('info') { <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"/></svg> }
              }
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-slate-800">{{ n.title }}</p>
              <p class="text-xs text-slate-500 mt-0.5 line-clamp-2">{{ n.message }}</p>
            </div>
            <button (click)="notif.remove(n.id)" class="shrink-0 w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="absolute bottom-0 left-0 h-0.5"
               [class.bg-emerald-500]="n.type === 'success'"
               [class.bg-red-500]="n.type === 'error'"
               [class.bg-amber-500]="n.type === 'warning'"
               [class.bg-indigo-500]="n.type === 'info'"
               style="width: 100%" [style.animation]="'shrink ' + (n.duration || 4000) + 'ms linear'">
          </div>
        </div>
      }
    </div>
    <style>
      @keyframes shrink { from { width: 100%; } to { width: 0%; } }
    </style>
  `
})
export class NotificationContainerComponent {
  constructor(public notif: NotificationService) {}
}
