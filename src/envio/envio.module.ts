import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnvioService } from './envio.service';
import { EnvioController, SeguimientoController, EstadoEnvioController } from './envio.controller';
import { Envio } from './entities/envio.entity';
import { Seguimiento } from './entities/seguimiento.entity';
import { Encomienda } from '../encomienda/entities/encomienda.entity';
import { Sucursal } from '../sucursal/entities/sucursal.entity';
import { EstadoEnvio } from '../seed/entities/estado-envio.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Envio, Seguimiento, Encomienda, Sucursal, EstadoEnvio])],
  providers: [EnvioService],
  controllers: [EnvioController, SeguimientoController, EstadoEnvioController],
  exports: [EnvioService],
})
export class EnvioModule {}