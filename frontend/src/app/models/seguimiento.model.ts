export interface Seguimiento {
  id: number;
  envioId: number;
  estadoId: number;
  ubicacion?: string;
  observaciones?: string;
  fecha: string;
  estado?: { id: number; nombre: string };
}

export interface CreateSeguimientoDto {
  envioId: number;
  estadoId: number;
  ubicacion?: string;
  observaciones?: string;
}
