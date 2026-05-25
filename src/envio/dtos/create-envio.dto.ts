import { IsInt, IsNumber, IsOptional, Min, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateEnvioDto {
  @ApiProperty({ type: Number, description: 'ID de la encomienda', example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  encomiendaId: number;

  @ApiProperty({ type: Number, description: 'ID de la sucursal de origen', example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sucursalOrigenId: number;

  @ApiProperty({ type: Number, description: 'ID de la sucursal de destino', example: 2 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sucursalDestinoId: number;

  @ApiProperty({ type: String, description: 'Fecha estimada de entrega', example: '2024-12-31', required: false })
  @IsOptional()
  @IsDateString()
  fechaEstimada?: string;

  @ApiProperty({ type: Number, description: 'Costo del envío', example: 25.00 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  costo: number;

  @ApiProperty({ type: Number, description: 'ID del estado inicial', example: 1, required: false })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  estadoId?: number;
}