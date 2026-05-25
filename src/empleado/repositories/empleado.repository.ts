import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Empleado } from '../entities/empleado.entity';

@Injectable()
export class EmpleadoRepository extends Repository<Empleado> {
  constructor(private dataSource: DataSource) {
    super(Empleado, dataSource.manager);
  }

  async findWithSucursal(): Promise<Empleado[]> {
    return this.find({ relations: ['sucursal'] });
  }

  async findBySucursal(sucursalId: number): Promise<Empleado[]> {
    return this.find({
      where: { sucursalId },
      relations: ['sucursal'],
    });
  }

  async search(term: string): Promise<Empleado[]> {
    return this.createQueryBuilder('empleado')
      .leftJoinAndSelect('empleado.sucursal', 'sucursal')
      .where('empleado.nombre ILIKE :term', { term: `%${term}%` })
      .orWhere('empleado.apellido ILIKE :term', { term: `%${term}%` })
      .orWhere('empleado.cargo ILIKE :term', { term: `%${term}%` })
      .getMany();
  }
}
