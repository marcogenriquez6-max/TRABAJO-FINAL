import { IsString, IsNotEmpty, IsOptional, IsInt, Min, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateEmpleadoDto {
  @ApiProperty({ type: String, description: 'Nombre del empleado', example: 'Carlos' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  nombre: string;

  @ApiProperty({ type: String, description: 'Apellido del empleado', example: 'García' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  apellido: string;

  @ApiProperty({ type: String, description: 'Cargo del empleado', example: 'Repartidor' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  cargo: string;

  @ApiProperty({ type: String, description: 'Teléfono del empleado', example: '+591 70123456', required: false })
  @IsOptional()
  @IsString()
  @Length(7, 20)
  telefono?: string;

  @ApiProperty({ type: Number, description: 'ID de la sucursal', example: 1, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sucursalId?: number;
}