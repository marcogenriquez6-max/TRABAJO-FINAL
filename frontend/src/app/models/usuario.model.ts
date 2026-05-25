export interface Usuario {
  id: number;
  nombre_usuario: string;
  rol: string;
  estado: boolean;
}

export interface CreateUsuarioDto {
  nombre_usuario: string;
  password: string;
  rol: string;
}
