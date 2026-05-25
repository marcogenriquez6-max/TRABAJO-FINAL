import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Envio } from '../entities/envio.entity';

@Injectable()
export class EnvioRepository extends Repository<Envio> {
  constructor(private dataSource: DataSource) {
    super(Envio, dataSource.manager);
  }

  async findWithRelations(): Promise<Envio[]> {
    return this.find({
      relations: ['encomienda', 'sucursalOrigen', 'sucursalDestino', 'estado', 'seguimientos'],
    });
  }

  async findOneWithRelations(id: number): Promise<Envio | null> {
    return this.findOne({
      where: { id },
      relations: ['encomienda', 'sucursalOrigen', 'sucursalDestino', 'estado', 'seguimientos'],
    });
  }

  async findByEstado(estadoId: number): Promise<Envio[]> {
    return this.find({
      where: { estadoId },
      relations: ['encomienda', 'estado'],
    });
  }

  async countByEstado(): Promise<any[]> {
    return this.createQueryBuilder('envio')
      .leftJoinAndSelect('envio.estado', 'estado')
      .select('estado.nombre', 'nombre')
      .addSelect('COUNT(envio.id)', 'total')
      .groupBy('estado.id')
      .addGroupBy('estado.nombre')
      .getRawMany();
  }

  async ingresosPorPeriodo(fechaInicio: Date, fechaFin: Date): Promise<number> {
    const result = await this.createQueryBuilder('envio')
      .select('SUM(envio.costo)', 'total')
      .where('envio.fecha_envio >= :fechaInicio', { fechaInicio })
      .andWhere('envio.fecha_envio <= :fechaFin', { fechaFin })
      .getRawOne();
    return result?.total ? Number(result.total) : 0;
  }

  async search(term: string): Promise<Envio[]> {
    return this.createQueryBuilder('envio')
      .leftJoinAndSelect('envio.encomienda', 'encomienda')
      .leftJoinAndSelect('envio.estado', 'estado')
      .leftJoinAndSelect('envio.sucursalOrigen', 'origen')
      .leftJoinAndSelect('envio.sucursalDestino', 'destino')
      .where('encomienda.codigo ILIKE :term', { term: `%${term}%` })
      .orWhere('origen.nombre ILIKE :term', { term: `%${term}%` })
      .orWhere('destino.nombre ILIKE :term', { term: `%${term}%` })
      .getMany();
  }
}
