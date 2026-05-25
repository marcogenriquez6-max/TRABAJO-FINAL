export interface Cliente {
  id: number;
  ci: string;
  nombre: string;
  apellido: string;
  telefono?: string;
  email?: string;
  direccion?: string;
  fechaRegistro: string;
}

export interface CreateClienteDto {
  ci: string;
  nombre: string;
  apellido: string;
  telefono?: string;
  email?: string;
  direccion?: string;
}

export interface ContactoCliente {
  id: number;
  clienteId: number;
  tipo: string;
  nombre: string;
  telefono: string;
}
