import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NotificationContainerComponent } from './components/notifications/notification-container.component';
import { ConfirmDialogComponent } from './components/notifications/confirm-dialog.component';
import { AlertDialogComponent } from './components/notifications/alert-dialog.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NotificationContainerComponent, ConfirmDialogComponent, AlertDialogComponent],
  templateUrl: './app.html',
})
export class App {}
