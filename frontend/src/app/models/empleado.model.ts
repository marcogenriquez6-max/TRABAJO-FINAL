import { Sucursal } from './sucursal.model';

export interface Empleado {
  id: number;
  nombre: string;
  apellido: string;
  cargo: string;
  telefono?: string;
  sucursalId?: number;
  sucursal?: Sucursal;
}

export interface CreateEmpleadoDto {
  nombre: string;
  apellido: string;
  cargo: string;
  telefono?: string;
  sucursalId?: number;
}
