import { IsString, IsNotEmpty, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEstadoEnvioDto {
  @ApiProperty({ type: String, description: 'Nombre del estado', example: 'Pendiente' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  nombre: string;
}
