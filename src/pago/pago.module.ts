import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PagoService } from './pago.service';
import { PagoController } from './pago.controller';
import { Pago } from './entities/pago.entity';
import { Envio } from '../envio/entities/envio.entity';
import { Factura } from '../factura/entities/factura.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Pago, Envio, Factura])],
  providers: [PagoService],
  controllers: [PagoController],
  exports: [PagoService],
})
export class PagoModule {}