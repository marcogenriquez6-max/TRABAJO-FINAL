import { IsOptional, IsString, IsNumber, Min, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateFacturaDto {
  @ApiProperty({ type: String, description: 'Número de factura (opcional)', example: 'FAC-ENC001', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  numeroFactura?: string;

  @ApiProperty({ type: String, description: 'Razón social del cliente', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  razonSocial?: string;

  @ApiProperty({ type: String, description: 'NIT del cliente', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  nit?: string;

  @ApiProperty({ type: String, description: 'Dirección del cliente', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  direccion?: string;

  @ApiProperty({ type: Number, description: 'Subtotal', example: 100.00, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  subtotal?: number;

  @ApiProperty({ type: Number, description: 'Impuesto (IVA)', example: 13.00, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  impuesto?: number;

  @ApiProperty({ type: Number, description: 'Descuento', example: 5.00, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  descuento?: number;

  @ApiProperty({ type: Number, description: 'Total final', example: 108.00, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  total?: number;

  @ApiProperty({ type: String, description: 'Código QR', required: false })
  @IsOptional()
  @IsString()
  codigoQr?: string;

  @ApiProperty({ type: String, description: 'Observaciones', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  observacion?: string;
}
