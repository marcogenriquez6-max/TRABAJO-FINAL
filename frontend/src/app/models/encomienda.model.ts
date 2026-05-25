import { Cliente } from './cliente.model';

export interface Encomienda {
  id: number;
  codigo: string;
  remitenteId: number;
  destinatarioId: number;
  remitente?: Cliente;
  destinatario?: Cliente;
  descripcion?: string;
  peso?: number;
  volumen?: number;
  valorDeclarado?: number;
  fechaRegistro: string;
  detalles?: DetalleEncomienda[];
  seguro?: Seguro;
}

export interface CreateEncomiendaDto {
  codigo: string;
  remitenteId: number;
  destinatarioId: number;
  descripcion?: string;
  peso?: number;
  volumen?: number;
  valorDeclarado?: number;
}

export interface DetalleEncomienda {
  id: number;
  encomiendaId: number;
  tipoId: number;
  cantidad: number;
  observaciones?: string;
  tipoPaquete?: TipoPaquete;
}

export interface TipoPaquete {
  id: number;
  nombre: string;
  descripcion?: string;
}

export interface Seguro {
  id: number;
  encomiendaId: number;
  monto?: number;
  descripcion?: string;
}
