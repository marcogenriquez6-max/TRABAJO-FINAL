import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-[#0b1120] via-[#130f2e] to-[#0b1120]">
      <div class="absolute inset-0 overflow-hidden pointer-events-none">
        <div class="absolute -top-48 -right-48 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[150px] animate-float-slow"></div>
        <div class="absolute -bottom-48 -left-48 w-[600px] h-[600px] bg-violet-500/10 rounded-full blur-[150px] animate-float-slow" style="animation-delay: -3s;"></div>
        <div class="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-fuchsia-500/5 rounded-full blur-[150px]"></div>
        <div class="absolute inset-0 bg-grid opacity-[0.03]"></div>
        <div class="absolute inset-0 bg-gradient-radial" style="--gradient-center: rgba(99,102,241,0.06)"></div>
      </div>

      <div class="relative w-full max-w-md mx-4 animate-fade-in-up">
        <div class="absolute -inset-2 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 rounded-[40px] blur-3xl opacity-20"></div>
        <div class="relative bg-white/[0.04] backdrop-blur-2xl rounded-[32px] p-10 border border-white/[0.06] shadow-2xl shadow-black/40">
          <div class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/30 ring-4 ring-white/[0.04] gradient-primary">
            <svg class="w-10 h-10 text-white drop-shadow-sm" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016a3.001 3.001 0 003.75.614m-16.5 0a3.004 3.004 0 01-.621-4.72L4.318 3.44A1.5 1.5 0 015.378 3h13.243a1.5 1.5 0 011.06.44l1.19 1.189a3 3 0 01-.621 4.72m-13.5 8.65h3.75a.75.75 0 00.75-.75V13.5a.75.75 0 00-.75-.75H6.75a.75.75 0 00-.75.75v3.75c0 .415.336.75.75.75z"/>
            </svg>
          </div>

          <div class="text-center mt-6 mb-8">
            <h1 class="text-2xl font-bold text-white tracking-tight">NovaCargo SRL</h1>
            <p class="text-sm text-white/40 mt-1.5 font-medium">Sistema Integral de Gestión de Encomiendas</p>
          </div>

          @if (error()) {
            <div class="flex items-center gap-2.5 bg-red-500/10 text-red-300 px-4 py-3 rounded-2xl text-sm mb-6 border border-red-500/15 animate-scale-in">
              <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <span>{{ error() }}</span>
            </div>
          }

          <form (ngSubmit)="onSubmit()" class="space-y-5" autocomplete="off">
            <div>
              <label class="text-sm font-medium text-white/50 mb-2 block">Usuario</label>
              <div class="relative group">
                <div class="absolute -inset-0.5 gradient-primary rounded-2xl opacity-0 group-focus-within:opacity-20 transition-opacity blur-sm duration-300"></div>
                <div class="absolute left-4 top-1/2 -translate-y-1/2 text-white/30">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/></svg>
                </div>
                <input [(ngModel)]="usuario" name="usuario" required autocomplete="off"
                       class="relative w-full bg-white/[0.04] border border-white/[0.06] rounded-2xl pl-11 pr-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-indigo-400/30 transition-all text-sm"
                       placeholder="Ingrese su usuario">
              </div>
            </div>
            <div>
              <label class="text-sm font-medium text-white/50 mb-2 block">Contraseña</label>
              <div class="relative group">
                <div class="absolute -inset-0.5 gradient-primary rounded-2xl opacity-0 group-focus-within:opacity-20 transition-opacity blur-sm duration-300"></div>
                <div class="absolute left-4 top-1/2 -translate-y-1/2 text-white/30">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"/></svg>
                </div>
                <input [(ngModel)]="password" name="password" type="password" required autocomplete="off"
                       class="relative w-full bg-white/[0.04] border border-white/[0.06] rounded-2xl pl-11 pr-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-indigo-400/30 transition-all text-sm"
                       placeholder="Ingrese su contraseña">
              </div>
            </div>
            <button type="submit" [disabled]="loading()"
                    class="w-full py-3 rounded-2xl text-sm font-semibold text-white gradient-primary hover:shadow-xl hover:shadow-indigo-500/25 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.98] relative overflow-hidden group">
              <div class="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-all duration-300"></div>
              @if (loading()) {
                <svg class="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
              }
              {{ loading() ? 'Ingresando...' : 'Ingresar al sistema' }}
            </button>
          </form>

          <div class="mt-8 pt-6 border-t border-white/[0.04] text-center">
            <p class="text-xs text-white/20 mb-2">Credenciales de prueba</p>
            <div class="grid grid-cols-2 gap-2">
              <div class="bg-white/[0.03] rounded-xl px-3 py-2 border border-white/[0.04]">
                <p class="text-[10px] text-indigo-300/60 font-mono">admin</p>
                <p class="text-[8px] text-white/20">admin123</p>
                <span class="text-[8px] text-indigo-400/40 font-medium">Administrador</span>
              </div>
              <div class="bg-white/[0.03] rounded-xl px-3 py-2 border border-white/[0.04]">
                <p class="text-[10px] text-indigo-300/60 font-mono">operador1</p>
                <p class="text-[8px] text-white/20">admin123</p>
                <span class="text-[8px] text-emerald-400/40 font-medium">Operador</span>
              </div>
              <div class="bg-white/[0.03] rounded-xl px-3 py-2 border border-white/[0.04]">
                <p class="text-[10px] text-indigo-300/60 font-mono">empleado1</p>
                <p class="text-[8px] text-white/20">admin123</p>
                <span class="text-[8px] text-amber-400/40 font-medium">Empleado</span>
              </div>
              <div class="bg-white/[0.03] rounded-xl px-3 py-2 border border-white/[0.04]">
                <p class="text-[10px] text-indigo-300/60 font-mono">supervisor</p>
                <p class="text-[8px] text-white/20">admin123</p>
                <span class="text-[8px] text-violet-400/40 font-medium">Administrador</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="absolute bottom-6 left-1/2 -translate-x-1/2 text-center">
        <p class="text-[10px] text-white/[0.06] font-medium tracking-[0.2em] uppercase">
          SIGEEN &copy; {{ year }} &mdash; NovaCargo Transportes SRL
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  usuario = '';
  password = '';
  loading = signal(false);
  error = signal('');
  year = new Date().getFullYear();

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit() {
    if (!this.usuario?.trim() || !this.password?.trim()) {
      this.error.set('Todos los campos son obligatorios');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.auth.login({ nombre_usuario: this.usuario.trim(), password: this.password }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.status === 401 ? 'Credenciales inválidas' : 'Error de conexión con el servidor');
      }
    });
  }
}
