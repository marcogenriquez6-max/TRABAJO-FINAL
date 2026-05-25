import { IsString, IsNotEmpty, IsOptional, IsNumber, IsInt, Min, Length, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateEncomiendaDto {
  @ApiProperty({ type: String, description: 'Código de seguimiento (auto-generado si no se envía)', example: 'ENC001', required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Length(1, 50)
  codigo?: string;

  @ApiProperty({ type: Number, description: 'ID del remitente', example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  remitenteId: number;

  @ApiProperty({ type: Number, description: 'ID del destinatario', example: 2 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  destinatarioId: number;

  @ApiProperty({ type: Number, description: 'Peso en kg', example: 5.5, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(10000)
  peso?: number;

  @ApiProperty({ type: Number, description: 'Volumen', example: 0.3, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1000)
  volumen?: number;

  @ApiProperty({ type: Number, description: 'Valor declarado', example: 200, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  valorDeclarado?: number;

  @ApiProperty({ type: String, description: 'Descripción del contenido', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  descripcion?: string;
}