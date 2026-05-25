import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Entrega } from '../entities/entrega.entity';

@Injectable()
export class EntregaRepository extends Repository<Entrega> {
  constructor(private dataSource: DataSource) {
    super(Entrega, dataSource.manager);
  }

  async findByEnvio(envioId: number): Promise<Entrega | null> {
    return this.findOne({
      where: { envioId },
      relations: ['envio'],
    });
  }

  async findWithRelations(): Promise<Entrega[]> {
    return this.find({
      relations: ['envio'],
      order: { fechaEntrega: 'DESC' },
    });
  }
}
