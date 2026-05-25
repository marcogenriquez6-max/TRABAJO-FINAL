import { ValidateNested, IsOptional, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { CreateEncomiendaDto } from './create-encomienda.dto';
import { CreateDetalleEncomiendaDto } from './create-detalle.dto';
import { CreateSeguroDto } from './create-seguro.dto';

export class CreateEncomiendaCompletaDto {
  @ApiProperty({ type: CreateEncomiendaDto, description: 'Datos de la encomienda' })
  @ValidateNested()
  @Type(() => CreateEncomiendaDto)
  encomienda: CreateEncomiendaDto;

  @ApiProperty({ type: [CreateDetalleEncomiendaDto], description: 'Detalles de la encomienda (opcional)', required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDetalleEncomiendaDto)
  detalles?: CreateDetalleEncomiendaDto[];

  @ApiProperty({ type: CreateSeguroDto, description: 'Seguro de la encomienda (opcional)', required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateSeguroDto)
  seguro?: CreateSeguroDto;
}
