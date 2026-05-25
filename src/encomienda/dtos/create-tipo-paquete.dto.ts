import { IsString, IsNotEmpty, IsOptional, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTipoPaqueteDto {
  @ApiProperty({ type: String, description: 'Nombre del tipo de paquete', example: 'Caja' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  nombre: string;

  @ApiProperty({ type: String, description: 'Descripción del tipo de paquete', example: 'Paquete en formato de caja estándar', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  descripcion?: string;
}