export interface Sucursal {
  id: number;
  nombre: string;
  direccion: string;
  ciudad: string;
  telefono?: string;
}

export interface CreateSucursalDto {
  nombre: string;
  direccion: string;
  ciudad: string;
  telefono?: string;
}
