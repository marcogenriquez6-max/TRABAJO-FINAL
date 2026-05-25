import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Encomienda } from '../entities/encomienda.entity';

@Injectable()
export class EncomiendaRepository extends Repository<Encomienda> {
  constructor(private dataSource: DataSource) {
    super(Encomienda, dataSource.manager);
  }

  async findByCodigo(codigo: string): Promise<Encomienda | null> {
    return this.findOne({ where: { codigo } });
  }

  async findWithRelations(): Promise<Encomienda[]> {
    return this.find({
      relations: ['remitente', 'destinatario', 'detalles', 'detalles.tipoPaquete', 'seguro'],
    });
  }

  async findOneWithRelations(id: number): Promise<Encomienda | null> {
    return this.findOne({
      where: { id },
      relations: ['remitente', 'destinatario', 'detalles', 'detalles.tipoPaquete', 'seguro'],
    });
  }

  async countByCliente(clienteId: number): Promise<number> {
    return this.count({
      where: [{ remitenteId: clienteId }, { destinatarioId: clienteId }],
    });
  }

  async topClientes(limit: number = 5): Promise<any[]> {
    return this.createQueryBuilder('encomienda')
      .leftJoinAndSelect('encomienda.remitente', 'remitente')
      .select('remitente.nombre', 'nombre')
      .addSelect('remitente.apellido', 'apellido')
      .addSelect('COUNT(encomienda.id)', 'total')
      .groupBy('remitente.id')
      .addGroupBy('remitente.nombre')
      .addGroupBy('remitente.apellido')
      .orderBy('total', 'DESC')
      .limit(limit)
      .getRawMany();
  }
}
