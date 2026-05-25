import { IsString, IsNotEmpty, IsEmail, IsOptional, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateClienteDto {
  @ApiProperty({ type: String, description: 'Cédula de identidad', example: '12345678' })
  @IsString()
  @IsNotEmpty()
  @Length(5, 20)
  ci: string;

  @ApiProperty({ type: String, description: 'Nombre del cliente', example: 'Juan' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  nombre: string;

  @ApiProperty({ type: String, description: 'Apellido del cliente', example: 'Pérez' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  apellido: string;

  @ApiProperty({ type: String, description: 'Email del cliente', example: 'juan@example.com', required: false })
  @IsOptional()
  @IsEmail()
  @Length(5, 255)
  email?: string;

  @ApiProperty({ type: String, description: 'Teléfono del cliente', example: '+591 70123456', required: false })
  @IsOptional()
  @IsString()
  @Length(7, 20)
  telefono?: string;

  @ApiProperty({ type: String, description: 'Dirección del cliente', example: 'Calle Principal 123', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  direccion?: string;
}