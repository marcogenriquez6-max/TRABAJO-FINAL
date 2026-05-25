import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Pago } from '../entities/pago.entity';

@Injectable()
export class PagoRepository extends Repository<Pago> {
  constructor(private dataSource: DataSource) {
    super(Pago, dataSource.manager);
  }

  async findWithRelations(): Promise<Pago[]> {
    return this.find({
      relations: ['envio', 'envio.estado'],
      order: { fecha: 'DESC' },
    });
  }

  async findOneWithRelations(id: number): Promise<Pago | null> {
    return this.findOne({
      where: { id },
      relations: ['envio', 'envio.estado', 'envio.encomienda'],
    });
  }

  async findByIdWithFactura(id: number): Promise<Pago | null> {
    return this.findOne({
      where: { id },
      relations: ['factura'],
    });
  }

  async totalIngresos(): Promise<number> {
    const result = await this.createQueryBuilder('pago')
      .select('SUM(pago.monto)', 'total')
      .getRawOne();
    return result?.total ? Number(result.total) : 0;
  }

  async ingresosPorMetodo(): Promise<any[]> {
    return this.createQueryBuilder('pago')
      .select('pago.metodo', 'metodo')
      .addSelect('SUM(pago.monto)', 'monto')
      .groupBy('pago.metodo')
      .getRawMany();
  }

  async countByMetodo(): Promise<any[]> {
    return this.createQueryBuilder('pago')
      .select('pago.metodo', 'metodo')
      .addSelect('COUNT(pago.id)', 'total')
      .groupBy('pago.metodo')
      .getRawMany();
  }
}
