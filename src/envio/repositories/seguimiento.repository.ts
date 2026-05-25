import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Seguimiento } from '../entities/seguimiento.entity';

@Injectable()
export class SeguimientoRepository extends Repository<Seguimiento> {
  constructor(private dataSource: DataSource) {
    super(Seguimiento, dataSource.manager);
  }

  async findWithRelations(): Promise<Seguimiento[]> {
    return this.find({
      relations: ['envio', 'estado'],
      order: { fecha: 'DESC' },
    });
  }

  async findByEnvio(envioId: number): Promise<Seguimiento[]> {
    return this.find({
      where: { envioId },
      relations: ['estado'],
      order: { fecha: 'ASC' },
    });
  }

  async ultimosMovimientos(limit: number = 10): Promise<Seguimiento[]> {
    return this.find({
      relations: ['envio', 'estado'],
      order: { fecha: 'DESC' },
      take: limit,
    });
  }
}
