import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Sucursal } from '../entities/sucursal.entity';

@Injectable()
export class SucursalRepository extends Repository<Sucursal> {
  constructor(private dataSource: DataSource) {
    super(Sucursal, dataSource.manager);
  }

  async findWithClientes(): Promise<Sucursal[]> {
    return this.find({ relations: ['clientes', 'empleados'] });
  }

  async findOneWithRelations(id: number): Promise<Sucursal | null> {
    return this.findOne({
      where: { id },
      relations: ['clientes', 'empleados'],
    });
  }

  async buscar(term: string): Promise<Sucursal[]> {
    return this.createQueryBuilder('sucursal')
      .leftJoinAndSelect('sucursal.clientes', 'clientes')
      .leftJoinAndSelect('sucursal.empleados', 'empleados')
      .where('sucursal.nombre ILIKE :term', { term: `%${term}%` })
      .orWhere('sucursal.ciudad ILIKE :term', { term: `%${term}%` })
      .getMany();
  }
}
