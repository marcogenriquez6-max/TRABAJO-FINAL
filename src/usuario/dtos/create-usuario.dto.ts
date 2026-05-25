import { IsString, IsNotEmpty, MinLength, IsOptional, IsBoolean, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUsuarioDto {
  @ApiProperty({ type: String, description: 'Nombre de usuario', example: 'admin' })
  @IsString()
  @IsNotEmpty()
  @Length(3, 50)
  nombre_usuario: string;

  @ApiProperty({ type: String, description: 'Password', example: 'password123' })
  @IsString()
  @MinLength(6)
  @Length(6, 100)
  password: string;

  @ApiProperty({ type: String, description: 'Rol del usuario', example: 'admin', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  rol?: string;

  @ApiProperty({ type: Boolean, description: 'Estado del usuario', required: false })
  @IsOptional()
  @IsBoolean()
  estado?: boolean;
}