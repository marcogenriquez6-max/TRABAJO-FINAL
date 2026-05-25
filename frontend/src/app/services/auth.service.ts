import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { LoginDto, LoginResponse } from '../models/common.model';
import { Usuario } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API = '/api';
  private tokenKey = 'auth_token';
  private userKey = 'auth_user';

  currentUser = signal<Usuario | null>(null);
  isAuthenticated = computed(() => this.currentUser() !== null);
  isAdmin = computed(() => this.currentUser()?.rol === 'admin');

  constructor(private http: HttpClient, private router: Router) {
    this.loadUser();
  }

  login(dto: LoginDto) {
    return this.http.post<LoginResponse>(`${this.API}/auth/login`, dto).pipe(
      tap(res => {
        localStorage.setItem(this.tokenKey, res.access_token);
        localStorage.setItem(this.userKey, JSON.stringify(res.user));
        this.currentUser.set(res.user as Usuario);
      })
    );
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  private loadUser() {
    const user = localStorage.getItem(this.userKey);
    if (user) {
      this.currentUser.set(JSON.parse(user));
    }
  }
}
