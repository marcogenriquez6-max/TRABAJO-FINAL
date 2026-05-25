import { Type } from 'class-transformer';
import { IsArray, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CreateDetalleEncomiendaDto } from './create-detalle.dto';

export class CreateDetallesEncomiendaDto {
  @ApiProperty({ type: [CreateDetalleEncomiendaDto], description: 'Array de detalles de encomienda' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDetalleEncomiendaDto)
  detalles: CreateDetalleEncomiendaDto[];
}