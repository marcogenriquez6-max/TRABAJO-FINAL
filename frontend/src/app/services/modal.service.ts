import { Injectable, signal } from '@angular/core';

export interface AlertDialog {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  buttonText?: string;
}

@Injectable({ providedIn: 'root' })
export class ModalService {
  private _alert = signal<AlertDialog | null>(null);
  readonly alert = this._alert.asReadonly();

  show(alert: AlertDialog) {
    this._alert.set(alert);
  }

  close() {
    this._alert.set(null);
  }
}
