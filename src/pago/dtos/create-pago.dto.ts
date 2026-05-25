import { IsNumber, IsNotEmpty, Min, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreatePagoDto {
  @ApiProperty({ type: Number, description: 'Monto del pago', example: 50.00 })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  monto: number;

  @ApiProperty({ type: String, description: 'Método de pago', example: 'Efectivo' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 50)
  metodo: string;
}