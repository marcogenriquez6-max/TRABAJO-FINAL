export interface Factura {
  id: number;
  pagoId: number;
  numeroFactura: string;
  nit?: string;
  razonSocial?: string;
  fecha: string;
  pago?: any;
}

export interface CreateFacturaDto {
  numeroFactura?: string;
  razonSocial?: string;
  nit?: string;
}
