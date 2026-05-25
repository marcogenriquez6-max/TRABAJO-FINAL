import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EncomiendaService } from './encomienda.service';
import { EncomiendaController, TipoPaqueteController } from './encomienda.controller';
import { Encomienda } from './entities/encomienda.entity';
import { DetalleEncomienda } from './entities/detalle-encomienda.entity';
import { Seguro } from './entities/seguro.entity';
import { TipoPaquete } from '../seed/entities/tipo-paquete.entity';
import { Cliente } from '../cliente/entities/cliente.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Encomienda, DetalleEncomienda, Seguro, TipoPaquete, Cliente])],
  providers: [EncomiendaService],
  controllers: [EncomiendaController, TipoPaqueteController],
  exports: [EncomiendaService],
})
export class EncomiendaModule {}