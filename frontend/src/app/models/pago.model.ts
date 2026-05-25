export interface Pago {
  id: number;
  envioId: number;
  monto: number;
  metodo: string;
  fecha: string;
  envio?: any;
}

export interface CreatePagoDto {
  monto: number;
  metodo: string;
}
