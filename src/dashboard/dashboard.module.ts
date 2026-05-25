import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Cliente } from '../cliente/entities/cliente.entity';
import { Envio } from '../envio/entities/envio.entity';
import { Pago } from '../pago/entities/pago.entity';
import { Seguimiento } from '../envio/entities/seguimiento.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cliente, Envio, Pago, Seguimiento])],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
