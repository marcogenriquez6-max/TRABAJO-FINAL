import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedService } from './seed.service';
import { EstadoEnvio } from './entities/estado-envio.entity';
import { TipoPaquete } from './entities/tipo-paquete.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { Cliente } from '../cliente/entities/cliente.entity';
import { Sucursal } from '../sucursal/entities/sucursal.entity';
import { Encomienda } from '../encomienda/entities/encomienda.entity';
import { Envio } from '../envio/entities/envio.entity';
import { Pago } from '../pago/entities/pago.entity';
import { Factura } from '../factura/entities/factura.entity';
import { Seguimiento } from '../envio/entities/seguimiento.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    EstadoEnvio, TipoPaquete, Usuario, Cliente, Sucursal,
    Encomienda, Envio, Pago, Factura, Seguimiento
  ])],
  providers: [SeedService],
  exports: [SeedService],
})
export class SeedModule {}
