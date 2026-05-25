import { IsInt, IsOptional, Min, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateSeguimientoDto {
  @ApiProperty({ type: Number, description: 'ID del envío', example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  envioId: number;

  @ApiProperty({ type: Number, description: 'ID del estado', example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  estadoId: number;

  @ApiProperty({ type: String, description: 'Ubicación actual', example: 'La Paz', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  ubicacion?: string;

  @ApiProperty({ type: String, description: 'Observaciones', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  observaciones?: string;
}