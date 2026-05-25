import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EntregaService } from './entrega.service';
import { EntregaController } from './entrega.controller';
import { Entrega } from './entities/entrega.entity';
import { Envio } from '../envio/entities/envio.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Entrega, Envio])],
  providers: [EntregaService],
  controllers: [EntregaController],
  exports: [EntregaService],
})
export class EntregaModule {}
