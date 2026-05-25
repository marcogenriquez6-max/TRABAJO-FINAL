import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Usuario } from '../entities/usuario.entity';

@Injectable()
export class UsuarioRepository extends Repository<Usuario> {
  constructor(private dataSource: DataSource) {
    super(Usuario, dataSource.manager);
  }

  async findByUsername(nombre_usuario: string): Promise<Usuario | null> {
    return this.findOne({ where: { nombre_usuario } });
  }

  async existsByUsername(nombre_usuario: string): Promise<boolean> {
    const count = await this.count({ where: { nombre_usuario } });
    return count > 0;
  }

  async findActivos(): Promise<Usuario[]> {
    return this.find({ where: { estado: true } });
  }

  async search(term: string): Promise<Usuario[]> {
    return this.createQueryBuilder('usuario')
      .where('usuario.nombre_usuario ILIKE :term', { term: `%${term}%` })
      .orWhere('usuario.rol ILIKE :term', { term: `%${term}%` })
      .getMany();
  }
}
