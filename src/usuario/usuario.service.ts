import { Injectable, NotFoundException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario } from './entities/usuario.entity';
import { CreateUsuarioDto } from './dtos/create-usuario.dto';
import { UpdateUsuarioDto } from './dtos/update-usuario.dto';
import { PaginationDto } from '../common/pagination.dto';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
  ) {}

  async create(createUsuarioDto: CreateUsuarioDto): Promise<Usuario> {
    const existingUsuario = await this.usuarioRepository.findOne({
      where: { nombre_usuario: createUsuarioDto.nombre_usuario },
    });

    if (existingUsuario) {
      throw new ConflictException('Ya existe un usuario con este nombre');
    }

    const hashedPassword = await bcrypt.hash(createUsuarioDto.password, 10);

    const usuario = this.usuarioRepository.create({
      ...createUsuarioDto,
      password: hashedPassword,
    });

    const savedUsuario = await this.usuarioRepository.save(usuario);
    const { password, ...result } = savedUsuario;
    return result as Usuario;
  }

  async findAll(paginationDto?: PaginationDto) {
    if (!paginationDto) {
      const usuarios = await this.usuarioRepository.find();
      return usuarios.map((u) => {
        const { password, ...result } = u;
        return result as Usuario;
      });
    }
    const { page = 1, limit = 10, sortBy = 'id', order = 'ASC', search = '' } = paginationDto;
    const [usuarios, total] = await this.usuarioRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { [sortBy]: order },
    });
    const data = usuarios.map((u) => {
      const { password, ...result } = u;
      return result as Usuario;
    });
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit), hasNextPage: page < Math.ceil(total / limit), hasPreviousPage: page > 1 } };
  }

  async findOne(id: number): Promise<Usuario> {
    const usuario = await this.usuarioRepository.findOne({ where: { id } });

    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    const { password, ...result } = usuario;
    return result as Usuario;
  }

  async update(id: number, updateUsuarioDto: UpdateUsuarioDto): Promise<Usuario> {
    const usuario = await this.findOne(id);

    if (updateUsuarioDto.nombre_usuario && updateUsuarioDto.nombre_usuario !== usuario.nombre_usuario) {
      const existing = await this.usuarioRepository.findOne({
        where: { nombre_usuario: updateUsuarioDto.nombre_usuario },
      });
      if (existing) {
        throw new ConflictException('Ya existe un usuario con este nombre');
      }
    }

    if (updateUsuarioDto.password) {
      updateUsuarioDto.password = await bcrypt.hash(updateUsuarioDto.password, 10);
    }

    Object.assign(usuario, updateUsuarioDto);
    const updated = await this.usuarioRepository.save(usuario);
    const { password, ...result } = updated;
    return result as Usuario;
  }

  async remove(id: number): Promise<void> {
    const usuario = await this.findOne(id);
    await this.usuarioRepository.remove(usuario);
  }

  async findByUsername(nombre_usuario: string): Promise<Usuario | null> {
    return this.usuarioRepository.findOne({
      where: { nombre_usuario },
    });
  }
}