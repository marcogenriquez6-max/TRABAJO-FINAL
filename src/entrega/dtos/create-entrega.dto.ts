import { IsString, IsOptional, IsNumber, IsDateString, Min, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateEntregaDto {
  @ApiProperty({ type: Number, description: 'ID del envío', example: 1 })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  envioId: number;

  @ApiProperty({ type: String, description: 'Fecha real de entrega', example: '2024-12-31', required: false })
  @IsOptional()
  @IsDateString()
  fechaEntrega?: string;

  @ApiProperty({ type: String, description: 'Nombre de quien recibe', example: 'Juan Pérez', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  nombreRecibe?: string;

  @ApiProperty({ type: String, description: 'Cédula de quien recibe', example: '12345678', required: false })
  @IsOptional()
  @IsString()
  @Length(5, 20)
  ciRecibe?: string;

  @ApiProperty({ type: String, description: 'Firma del receptor (URL)', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  firma?: string;
}
