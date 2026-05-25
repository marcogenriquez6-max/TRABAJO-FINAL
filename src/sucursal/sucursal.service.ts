import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Sucursal } from './entities/sucursal.entity';
import { CreateSucursalDto } from './dtos/create-sucursal.dto';
import { UpdateSucursalDto } from './dtos/update-sucursal.dto';
import { PaginationDto } from '../common/pagination.dto';

@Injectable()
export class SucursalService {
  constructor(
    @InjectRepository(Sucursal)
    private sucursalRepository: Repository<Sucursal>,
  ) {}

  async create(createSucursalDto: CreateSucursalDto): Promise<Sucursal> {
    const existingSucursal = await this.sucursalRepository.findOne({
      where: { nombre: createSucursalDto.nombre },
    });

    if (existingSucursal) {
      throw new ConflictException('Ya existe una sucursal con este nombre');
    }

    const sucursal = this.sucursalRepository.create(createSucursalDto);
    return this.sucursalRepository.save(sucursal);
  }

  async findAll(paginationDto?: PaginationDto) {
    const relations = ['clientes', 'empleados'];
    if (!paginationDto) {
      return this.sucursalRepository.find({ relations });
    }
    const { page = 1, limit = 10, sortBy = 'id', order = 'ASC', search = '' } = paginationDto;
    const where = search ? { nombre: Like(`%${search}%`) } : {};
    const [data, total] = await this.sucursalRepository.findAndCount({
      relations,
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { [sortBy]: order },
    });
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit), hasNextPage: page < Math.ceil(total / limit), hasPreviousPage: page > 1 } };
  }

  async findOne(id: number): Promise<Sucursal> {
    const sucursal = await this.sucursalRepository.findOne({
      where: { id },
      relations: ['clientes', 'empleados'],
    });

    if (!sucursal) {
      throw new NotFoundException(`Sucursal con ID ${id} no encontrada`);
    }

    return sucursal;
  }

  async update(id: number, updateSucursalDto: UpdateSucursalDto): Promise<Sucursal> {
    const sucursal = await this.findOne(id);

    if (updateSucursalDto.nombre && updateSucursalDto.nombre !== sucursal.nombre) {
      const existingSucursal = await this.sucursalRepository.findOne({
        where: { nombre: updateSucursalDto.nombre },
      });

      if (existingSucursal) {
        throw new ConflictException('Ya existe una sucursal con este nombre');
      }
    }

    Object.assign(sucursal, updateSucursalDto);
    return this.sucursalRepository.save(sucursal);
  }

  async remove(id: number): Promise<void> {
    const sucursal = await this.findOne(id);
    await this.sucursalRepository.remove(sucursal);
  }

  async getEmpleados(sucursalId: number) {
    const sucursal = await this.findOne(sucursalId);
    return sucursal.empleados;
  }
}