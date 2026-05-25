import { IsString, IsNotEmpty, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ type: String, description: 'Nombre de usuario', example: 'admin' })
  @IsString()
  @IsNotEmpty()
  @Length(3, 50)
  nombre_usuario: string;

  @ApiProperty({ type: String, description: 'Password', example: 'password123' })
  @IsString()
  @IsNotEmpty()
  @Length(6, 100)
  password: string;
}