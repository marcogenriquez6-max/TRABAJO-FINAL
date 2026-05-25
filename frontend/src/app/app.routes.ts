import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { MainLayoutComponent } from './components/layout/main-layout.component';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ClientesComponent } from './pages/clientes/clientes.component';
import { SucursalesComponent } from './pages/sucursales/sucursales.component';
import { EncomiendasComponent } from './pages/encomiendas/encomiendas.component';
import { EnviosComponent } from './pages/envios/envios.component';
import { SeguimientoComponent } from './pages/seguimiento/seguimiento.component';
import { PagosComponent } from './pages/pagos/pagos.component';
import { FacturasComponent } from './pages/facturas/facturas.component';
import { UsuariosComponent } from './pages/usuarios/usuarios.component';
import { EmpleadosComponent } from './pages/empleados/empleados.component';
import { ReportesComponent } from './pages/reportes/reportes.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'clientes', component: ClientesComponent },
      { path: 'sucursales', component: SucursalesComponent },
      { path: 'encomiendas', component: EncomiendasComponent },
      { path: 'envios', component: EnviosComponent },
      { path: 'seguimiento', component: SeguimientoComponent },
      { path: 'pagos', component: PagosComponent },
      { path: 'facturas', component: FacturasComponent },
      { path: 'usuarios', component: UsuariosComponent },
      { path: 'empleados', component: EmpleadosComponent },
      { path: 'reportes', component: ReportesComponent },
      { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
    ]
  },
  { path: '**', redirectTo: '/dashboard' },
];
