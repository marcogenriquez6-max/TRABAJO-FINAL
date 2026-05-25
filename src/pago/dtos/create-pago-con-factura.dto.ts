import { IsOptional, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { CreatePagoDto } from './create-pago.dto';
import { CreateFacturaDto } from '../../factura/dtos/create-factura.dto';

export class CreatePagoConFacturaDto {
  @ApiProperty({ type: CreatePagoDto, description: 'Datos del pago' })
  @ValidateNested()
  @Type(() => CreatePagoDto)
  pago: CreatePagoDto;

  @ApiProperty({ type: CreateFacturaDto, description: 'Datos de la factura (opcional)', required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateFacturaDto)
  factura?: CreateFacturaDto;
}
