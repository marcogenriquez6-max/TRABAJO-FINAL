import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError, timeout, TimeoutError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly API = '/api';

  constructor(private http: HttpClient) {}

  get endpoint() { return this.API; }

  private handleError(error: any) {
    if (error instanceof TimeoutError) {
      return throwError(() => ({ message: 'La solicitud tardó demasiado. Intente nuevamente.' }));
    }
    if (error.status === 0) {
      return throwError(() => ({ message: 'No se puede conectar con el servidor. Verifique su conexión.' }));
    }
    const msg = error.error?.message || error.message || 'Error inesperado';
    return throwError(() => ({ ...error, message: msg }));
  }

  get<T>(url: string): Observable<T> {
    return this.http.get<T>(`${this.API}${url}`).pipe(
      timeout(15000),
      catchError(e => this.handleError(e))
    );
  }

  post<T>(url: string, body: any): Observable<T> {
    return this.http.post<T>(`${this.API}${url}`, body).pipe(
      timeout(15000),
      catchError(e => this.handleError(e))
    );
  }

  patch<T>(url: string, body: any): Observable<T> {
    return this.http.patch<T>(`${this.API}${url}`, body).pipe(
      timeout(15000),
      catchError(e => this.handleError(e))
    );
  }

  delete<T>(url: string): Observable<T> {
    return this.http.delete<T>(`${this.API}${url}`).pipe(
      timeout(15000),
      catchError(e => this.handleError(e))
    );
  }
}
