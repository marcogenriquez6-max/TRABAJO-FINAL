import { Injectable, signal } from '@angular/core';

export interface ConfirmDialog {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private _dialog = signal<ConfirmDialog | null>(null);
  readonly dialog = this._dialog.asReadonly();

  show(dialog: ConfirmDialog) {
    this._dialog.set(dialog);
  }

  close() {
    this._dialog.set(null);
  }
}
