import { Component, input, computed } from '@angular/core';

@Component({
  selector: 'app-skeleton-table',
  standalone: true,
  template: `
    <div class="space-y-3 p-4">
      @for (r of rowsArray(); track r) {
        <div class="flex gap-4">
          @for (c of cols(); track c) {
            <div class="skeleton h-5 rounded-lg flex-1" [style.maxWidth]="c + 'px'"></div>
          }
        </div>
      }
    </div>
  `
})
export class SkeletonTableComponent {
  rows = input(5);
  cols = input([120, 160, 100, 180, 80]);
  rowsArray = computed(() => Array.from({ length: this.rows() }, (_, i) => i));
}
