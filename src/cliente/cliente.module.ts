import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClienteService } from './cliente.service';
import { ClienteController } from './cliente.controller';
import { Cliente } from './entities/cliente.entity';
import { ContactoCliente } from './entities/contacto-cliente.entity';
import { Sucursal } from '../sucursal/entities/sucursal.entity';
import { Encomienda } from '../encomienda/entities/encomienda.entity';
import { ClienteRepository } from './repositories/cliente.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Cliente, ContactoCliente, Sucursal, Encomienda])],
  providers: [ClienteRepository, ClienteService],
  controllers: [ClienteController],
  exports: [ClienteService],
})
export class ClienteModule {}
