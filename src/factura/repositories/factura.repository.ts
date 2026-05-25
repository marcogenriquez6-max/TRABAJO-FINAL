import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Factura } from '../entities/factura.entity';

@Injectable()
export class FacturaRepository extends Repository<Factura> {
  constructor(private dataSource: DataSource) {
    super(Factura, dataSource.manager);
  }

  async findWithRelations(): Promise<Factura[]> {
    return this.find({
      relations: ['pago'],
      order: { fecha: 'DESC' },
    });
  }

  async findOneWithRelations(id: number): Promise<Factura | null> {
    return this.findOne({
      where: { id },
      relations: ['pago', 'pago.envio'],
    });
  }

  async findByPago(pagoId: number): Promise<Factura | null> {
    return this.findOne({
      where: { pagoId },
      relations: ['pago'],
    });
  }

  async search(term: string): Promise<Factura[]> {
    return this.createQueryBuilder('factura')
      .leftJoinAndSelect('factura.pago', 'pago')
      .where('factura.numero_factura ILIKE :term', { term: `%${term}%` })
      .orWhere('factura.nit ILIKE :term', { term: `%${term}%` })
      .orWhere('factura.razon_social ILIKE :term', { term: `%${term}%` })
      .getMany();
  }
}
