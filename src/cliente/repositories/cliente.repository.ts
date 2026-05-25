import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Cliente } from '../entities/cliente.entity';

@Injectable()
export class ClienteRepository extends Repository<Cliente> {
  constructor(private dataSource: DataSource) {
    super(Cliente, dataSource.manager);
  }

  async findWithRelations(): Promise<Cliente[]> {
    return this.find({ relations: ['contactos', 'sucursales'] });
  }

  async findOneWithRelations(id: number): Promise<Cliente | null> {
    return this.findOne({
      where: { id },
      relations: ['contactos', 'sucursales'],
    });
  }

  async findByCi(ci: string): Promise<Cliente | null> {
    return this.findOne({ where: { ci } });
  }

  async existsByCi(ci: string): Promise<boolean> {
    const count = await this.count({ where: { ci } });
    return count > 0;
  }

  async search(term: string): Promise<Cliente[]> {
    return this.createQueryBuilder('cliente')
      .leftJoinAndSelect('cliente.contactos', 'contactos')
      .leftJoinAndSelect('cliente.sucursales', 'sucursales')
      .where('cliente.nombre ILIKE :term', { term: `%${term}%` })
      .orWhere('cliente.apellido ILIKE :term', { term: `%${term}%` })
      .orWhere('cliente.ci ILIKE :term', { term: `%${term}%` })
      .orWhere('cliente.email ILIKE :term', { term: `%${term}%` })
      .getMany();
  }
}
