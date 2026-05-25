import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Empleado } from './entities/empleado.entity';
import { Sucursal } from '../sucursal/entities/sucursal.entity';
import { CreateEmpleadoDto } from './dtos/create-empleado.dto';
import { UpdateEmpleadoDto } from './dtos/update-empleado.dto';
import { PaginationDto } from '../common/pagination.dto';

@Injectable()
export class EmpleadoService {
  constructor(
    @InjectRepository(Empleado)
    private empleadoRepository: Repository<Empleado>,
    @InjectRepository(Sucursal)
    private sucursalRepository: Repository<Sucursal>,
  ) {}

  async create(createEmpleadoDto: CreateEmpleadoDto): Promise<Empleado> {
    if (createEmpleadoDto.sucursalId) {
      const sucursal = await this.sucursalRepository.findOne({
        where: { id: createEmpleadoDto.sucursalId },
      });

      if (!sucursal) {
        throw new NotFoundException(`Sucursal con ID ${createEmpleadoDto.sucursalId} no encontrada`);
      }
    }

    const empleado = this.empleadoRepository.create(createEmpleadoDto);
    return this.empleadoRepository.save(empleado);
  }

  async findAll(paginationDto?: PaginationDto) {
    if (!paginationDto) {
      return this.empleadoRepository.find({ relations: ['sucursal'] });
    }
    const { page = 1, limit = 10, sortBy = 'id', order = 'ASC', search = '' } = paginationDto;
    const [data, total] = await this.empleadoRepository.findAndCount({
      relations: ['sucursal'],
      skip: (page - 1) * limit,
      take: limit,
      order: { [sortBy]: order },
    });
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit), hasNextPage: page < Math.ceil(total / limit), hasPreviousPage: page > 1 } };
  }

  async findOne(id: number): Promise<Empleado> {
    const empleado = await this.empleadoRepository.findOne({
      where: { id },
      relations: ['sucursal'],
    });

    if (!empleado) {
      throw new NotFoundException(`Empleado con ID ${id} no encontrado`);
    }

    return empleado;
  }

  async update(id: number, updateEmpleadoDto: UpdateEmpleadoDto): Promise<Empleado> {
    const empleado = await this.findOne(id);

    if (updateEmpleadoDto.sucursalId) {
      const sucursal = await this.sucursalRepository.findOne({
        where: { id: updateEmpleadoDto.sucursalId },
      });

      if (!sucursal) {
        throw new NotFoundException(`Sucursal con ID ${updateEmpleadoDto.sucursalId} no encontrada`);
      }
    }

    Object.assign(empleado, updateEmpleadoDto);
    return this.empleadoRepository.save(empleado);
  }

  async remove(id: number): Promise<void> {
    const empleado = await this.findOne(id);
    await this.empleadoRepository.remove(empleado);
  }
}