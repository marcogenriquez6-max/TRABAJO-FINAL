import { IsString, IsNumber, IsOptional, Min, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateSeguroDto {
  @ApiProperty({ type: Number, description: 'Monto del seguro', example: 20.00 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  monto: number;

  @ApiProperty({ type: String, description: 'Descripción del seguro', example: 'Seguro básico contra daños', required: false })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  descripcion?: string;
}