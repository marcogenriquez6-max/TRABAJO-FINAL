import { Encomienda } from './encomienda.model';
import { Sucursal } from './sucursal.model';

export interface Envio {
  id: number;
  encomiendaId: number;
  sucursalOrigenId: number;
  sucursalDestinoId: number;
  estadoId: number;
  fechaEnvio?: string;
  fechaEstimada?: string;
  costo: number;
  encomienda?: Encomienda;
  sucursalOrigen?: Sucursal;
  sucursalDestino?: Sucursal;
  estado?: EstadoEnvio;
}

export interface CreateEnvioDto {
  encomiendaId: number;
  sucursalOrigenId: number;
  sucursalDestinoId: number;
  fechaEstimada?: string;
  costo: number;
  estadoId: number;
}

export interface EstadoEnvio {
  id: number;
  nombre: string;
}
