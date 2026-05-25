import { IsString, IsNotEmpty, IsOptional, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateContactoDto {
  @ApiProperty({ type: String, description: 'Nombre del contacto', example: 'María' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  nombre: string;

  @ApiProperty({ type: String, description: 'Teléfono del contacto', example: '+591 70123456' })
  @IsString()
  @IsNotEmpty()
  @Length(7, 20)
  telefono: string;

  @ApiProperty({ type: String, description: 'Tipo de contacto', example: 'Emergencia', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  tipo?: string;
}