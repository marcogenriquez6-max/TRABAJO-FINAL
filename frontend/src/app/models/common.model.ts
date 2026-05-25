export interface LoginDto {
  nombre_usuario: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: {
    id: number;
    nombre_usuario: string;
    rol: string;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
