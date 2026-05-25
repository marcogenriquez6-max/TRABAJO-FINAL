import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  template: `
    <div class="flex items-center justify-between px-4 py-3 bg-white border-t border-slate-100">
      <span class="text-xs text-slate-500">
        Página {{ page() }} de {{ totalPages() }} — {{ total() }} registros
      </span>
      <div class="flex gap-1">
        <button (click)="goTo(page() - 1)" [disabled]="page() <= 1"
                class="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5"/></svg>
        </button>
        @for (p of pages(); track p) {
          <button (click)="goTo(p)"
                  class="w-8 h-8 rounded-xl font-medium text-xs transition-all duration-200"
                  [class.bg-indigo-600]="p === page()"
                  [class.text-white]="p === page()"
                  [class.shadow-sm]="p === page()"
                  [class.text-slate-500]="p !== page()"
                  [class.hover:bg-slate-100]="p !== page()">{{ p }}</button>
        }
        <button (click)="goTo(page() + 1)" [disabled]="page() >= totalPages()"
                class="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5"/></svg>
        </button>
      </div>
    </div>
  `
})
export class PaginationComponent {
  page = input(1);
  totalPages = input(1);
  total = input(0);
  pageChange = output<number>();

  pages = computed(() => {
    const total = this.totalPages();
    const current = this.page();
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    const start = Math.max(1, Math.min(current - 2, total - 4));
    return Array.from({ length: 5 }, (_, i) => start + i);
  });

  goTo(p: number) {
    if (p >= 1 && p <= this.totalPages() && p !== this.page()) {
      this.pageChange.emit(p);
    }
  }
}
