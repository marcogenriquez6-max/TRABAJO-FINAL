import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SucursalService } from './sucursal.service';
import { SucursalController } from './sucursal.controller';
import { Sucursal } from './entities/sucursal.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Sucursal])],
  providers: [SucursalService],
  controllers: [SucursalController],
  exports: [SucursalService],
})
export class SucursalModule {}