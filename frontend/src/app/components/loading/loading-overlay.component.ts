import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading',
  standalone: true,
  template: `
    @if (isLoading()) {
      <div class="absolute inset-0 bg-white/60 backdrop-blur-sm rounded-2xl flex items-center justify-center z-20">
        <div class="flex flex-col items-center gap-3">
          <div class="w-8 h-8 border-[2.5px] border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <span class="text-xs text-slate-500 font-medium">{{ message() }}</span>
        </div>
      </div>
    }
  `
})
export class LoadingOverlayComponent {
  isLoading = input(false);
  message = input('Cargando...');
}
