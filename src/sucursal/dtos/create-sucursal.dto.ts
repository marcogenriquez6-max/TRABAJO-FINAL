import { IsString, IsNotEmpty, IsOptional, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSucursalDto {
  @ApiProperty({ type: String, description: 'Nombre de la sucursal', example: 'Sucursal Central' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  nombre: string;

  @ApiProperty({ type: String, description: 'Dirección de la sucursal', example: 'Av. Principal 456' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 255)
  direccion: string;

  @ApiProperty({ type: String, description: 'Ciudad de la sucursal', example: 'La Paz' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  ciudad: string;

  @ApiProperty({ type: String, description: 'Teléfono de la sucursal', example: '+591 70123456', required: false })
  @IsOptional()
  @IsString()
  @Length(7, 20)
  telefono?: string;
}