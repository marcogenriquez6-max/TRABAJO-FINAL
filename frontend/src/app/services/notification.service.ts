import { Injectable, signal } from '@angular/core';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number;
  removing?: boolean;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private _notifications = signal<Notification[]>([]);
  readonly notifications = this._notifications.asReadonly();
  private counter = 0;

  success(title: string, message: string, duration = 4000) {
    this.add('success', title, message, duration);
  }
  error(title: string, message: string, duration = 5000) {
    this.add('error', title, message, duration);
  }
  warning(title: string, message: string, duration = 4000) {
    this.add('warning', title, message, duration);
  }
  info(title: string, message: string, duration = 3000) {
    this.add('info', title, message, duration);
  }

  private add(type: NotificationType, title: string, message: string, duration: number) {
    const id = ++this.counter;
    this._notifications.update(n => [...n, { id, type, title, message }]);
    if (duration > 0) {
      setTimeout(() => this.remove(id), duration);
    }
  }

  remove(id: number) {
    this._notifications.update(n => n.map(x => x.id === id ? { ...x, removing: true } : x));
    setTimeout(() => this._notifications.update(n => n.filter(x => x.id !== id)), 300);
  }
}
