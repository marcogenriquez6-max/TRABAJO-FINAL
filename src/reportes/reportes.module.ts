import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportesController } from './reportes.controller';
import { ReportesService } from './reportes.service';
import { Pago } from '../pago/entities/pago.entity';
import { Envio } from '../envio/entities/envio.entity';
import { Encomienda } from '../encomienda/entities/encomienda.entity';
import { Cliente } from '../cliente/entities/cliente.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Pago, Envio, Encomienda, Cliente])],
  controllers: [ReportesController],
  providers: [ReportesService],
})
export class ReportesModule {}
