import { IsInt, IsString, IsOptional, Min, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateDetalleEncomiendaDto {
  @ApiProperty({ type: Number, description: 'ID del tipo de paquete', example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  tipoId: number;

  @ApiProperty({ type: Number, description: 'Cantidad de paquetes', example: 2 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  cantidad: number;

  @ApiProperty({ type: String, description: 'Observaciones', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  observaciones?: string;
}