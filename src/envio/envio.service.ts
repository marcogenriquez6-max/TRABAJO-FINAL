import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Envio } from './entities/envio.entity';
import { Seguimiento } from './entities/seguimiento.entity';
import { Encomienda } from '../encomienda/entities/encomienda.entity';
import { Sucursal } from '../sucursal/entities/sucursal.entity';
import { CreateEnvioDto } from './dtos/create-envio.dto';
import { UpdateEnvioDto } from './dtos/update-envio.dto';
import { CreateSeguimientoDto } from './dtos/create-seguimiento.dto';
import { UpdateSeguimientoDto } from './dtos/update-seguimiento.dto';
import { CreateEstadoEnvioDto } from './dtos/create-estado-envio.dto';
import { UpdateEstadoEnvioDto } from './dtos/update-estado-envio.dto';
import { EstadoEnvio } from '../seed/entities/estado-envio.entity';
import { PaginationDto } from '../common/pagination.dto';

@Injectable()
export class EnvioService {
  constructor(
    @InjectRepository(Envio)
    private envioRepository: Repository<Envio>,
    @InjectRepository(Seguimiento)
    private seguimientoRepository: Repository<Seguimiento>,
    @InjectRepository(EstadoEnvio)
    private estadoEnvioRepository: Repository<EstadoEnvio>,
    @InjectRepository(Encomienda)
    private encomiendaRepository: Repository<Encomienda>,
    @InjectRepository(Sucursal)
    private sucursalRepository: Repository<Sucursal>,
  ) {}

  async generarEnvio(dto: CreateEnvioDto): Promise<Envio> {
    const encomienda = await this.encomiendaRepository.findOne({ where: { id: dto.encomiendaId } });
    if (!encomienda) {
      throw new NotFoundException(`Encomienda con ID ${dto.encomiendaId} no encontrada`);
    }

    const sucursalOrigen = await this.sucursalRepository.findOne({ where: { id: dto.sucursalOrigenId } });
    if (!sucursalOrigen) {
      throw new NotFoundException(`Sucursal de origen con ID ${dto.sucursalOrigenId} no encontrada`);
    }

    const sucursalDestino = await this.sucursalRepository.findOne({ where: { id: dto.sucursalDestinoId } });
    if (!sucursalDestino) {
      throw new NotFoundException(`Sucursal de destino con ID ${dto.sucursalDestinoId} no encontrada`);
    }

    const envioExistente = await this.envioRepository.findOne({ where: { encomiendaId: dto.encomiendaId } });
    if (envioExistente) {
      throw new ConflictException(`La encomienda ${dto.encomiendaId} ya tiene un envío asignado (ID: ${envioExistente.id})`);
    }

    let estadoId = dto.estadoId;
    if (estadoId) {
      const estadoValido = await this.estadoEnvioRepository.findOne({ where: { id: estadoId } });
      if (!estadoValido) {
        throw new NotFoundException(`Estado con ID ${estadoId} no encontrado`);
      }
    } else {
      const estadoInicial = await this.estadoEnvioRepository.findOne({ where: { nombre: 'Registrado' } });
      if (!estadoInicial) {
        throw new NotFoundException('Estado inicial "Registrado" no encontrado. Ejecute el seed primero.');
      }
      estadoId = estadoInicial.id;
    }

    const fechaEnvio = new Date();
    const fechaEstimada = dto.fechaEstimada
      ? new Date(dto.fechaEstimada)
      : new Date(fechaEnvio.getTime() + 5 * 24 * 60 * 60 * 1000);

    const envio = this.envioRepository.create({
      encomiendaId: dto.encomiendaId,
      sucursalOrigenId: dto.sucursalOrigenId,
      sucursalDestinoId: dto.sucursalDestinoId,
      costo: dto.costo,
      estadoId,
      fechaEnvio,
      fechaEstimada,
    });

    const savedEnvio = await this.envioRepository.save(envio);

    const seguimiento = this.seguimientoRepository.create({
      envioId: savedEnvio.id,
      estadoId,
      ubicacion: 'Registro inicial',
      fecha: fechaEnvio,
      observaciones: 'Envío registrado exitosamente',
    });
    await this.seguimientoRepository.save(seguimiento);

    return savedEnvio;
  }

  async findAll(paginationDto?: PaginationDto) {
    const relations = ['encomienda', 'sucursalOrigen', 'sucursalDestino', 'estado'];
    if (!paginationDto) {
      return this.envioRepository.find({ relations });
    }
    const { page = 1, limit = 10, sortBy = 'id', order = 'ASC', search = '' } = paginationDto;
    const [data, total] = await this.envioRepository.findAndCount({
      relations,
      skip: (page - 1) * limit,
      take: limit,
      order: { [sortBy]: order },
    });
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit), hasNextPage: page < Math.ceil(total / limit), hasPreviousPage: page > 1 } };
  }

  async findOne(id: number): Promise<Envio> {
    const envio = await this.envioRepository.findOne({
      where: { id },
      relations: ['encomienda', 'sucursalOrigen', 'sucursalDestino', 'estado'],
    });
    if (!envio) {
      throw new NotFoundException(`Envio ${id} no encontrado`);
    }
    return envio;
  }

  async update(id: number, dto: UpdateEnvioDto): Promise<Envio> {
    const envio = await this.findOne(id);
    Object.assign(envio, dto);
    return this.envioRepository.save(envio);
  }

  async remove(id: number): Promise<void> {
    const envio = await this.findOne(id);
    await this.envioRepository.remove(envio);
  }

  async addSeguimiento(envioId: number, dto: CreateSeguimientoDto): Promise<Seguimiento> {
    await this.findOne(envioId);
    const seguimiento = this.seguimientoRepository.create({
      ...dto,
      envioId,
    });
    return this.seguimientoRepository.save(seguimiento);
  }

  async getSeguimientos(envioId: number): Promise<Seguimiento[]> {
    await this.findOne(envioId);
    return this.seguimientoRepository.find({ where: { envioId } });
  }

  async updateEstado(id: number, estadoId: number): Promise<Envio> {
    const envio = await this.findOne(id);
    const estado = await this.estadoEnvioRepository.findOne({ where: { id: estadoId } });
    if (!estado) {
      throw new NotFoundException(`Estado con ID ${estadoId} no encontrado`);
    }
    envio.estadoId = estadoId;
    const updatedEnvio = await this.envioRepository.save(envio);

    const seguimiento = this.seguimientoRepository.create({
      envioId: id,
      estadoId: estadoId,
      ubicacion: 'Actualización de estado',
    });
    await this.seguimientoRepository.save(seguimiento);

    return updatedEnvio;
  }

  async createSeguimiento(dto: CreateSeguimientoDto): Promise<Seguimiento> {
    const envio = await this.envioRepository.findOne({ where: { id: dto.envioId } });
    if (!envio) {
      throw new NotFoundException(`Envío con ID ${dto.envioId} no encontrado`);
    }
    const estado = await this.estadoEnvioRepository.findOne({ where: { id: dto.estadoId } });
    if (!estado) {
      throw new NotFoundException(`Estado con ID ${dto.estadoId} no encontrado`);
    }
    const seguimiento = this.seguimientoRepository.create(dto);
    return this.seguimientoRepository.save(seguimiento);
  }

  async findAllSeguimiento(): Promise<Seguimiento[]> {
    return this.seguimientoRepository.find({
      relations: ['envio', 'estado'],
    });
  }

  async findOneSeguimiento(id: number): Promise<Seguimiento> {
    const seguimiento = await this.seguimientoRepository.findOne({
      where: { id },
      relations: ['envio', 'estado'],
    });
    if (!seguimiento) {
      throw new NotFoundException(`Seguimiento con ID ${id} no encontrado`);
    }
    return seguimiento;
  }

  async updateSeguimiento(id: number, dto: UpdateSeguimientoDto): Promise<Seguimiento> {
    const seguimiento = await this.findOneSeguimiento(id);
    if (dto.estadoId) {
      const estado = await this.estadoEnvioRepository.findOne({ where: { id: dto.estadoId } });
      if (!estado) {
        throw new NotFoundException(`Estado con ID ${dto.estadoId} no encontrado`);
      }
    }
    Object.assign(seguimiento, dto);
    return this.seguimientoRepository.save(seguimiento);
  }

  async removeSeguimiento(id: number): Promise<void> {
    const seguimiento = await this.findOneSeguimiento(id);
    await this.seguimientoRepository.remove(seguimiento);
  }

  async createEstadoEnvio(dto: CreateEstadoEnvioDto): Promise<EstadoEnvio> {
    const existing = await this.estadoEnvioRepository.findOne({
      where: { nombre: dto.nombre },
    });
    if (existing) {
      throw new ConflictException('Ya existe un estado con este nombre');
    }
    const estado = this.estadoEnvioRepository.create(dto);
    return this.estadoEnvioRepository.save(estado);
  }

  async findAllEstadoEnvio(): Promise<EstadoEnvio[]> {
    return this.estadoEnvioRepository.find();
  }

  async findOneEstadoEnvio(id: number): Promise<EstadoEnvio> {
    const estado = await this.estadoEnvioRepository.findOne({ where: { id } });
    if (!estado) {
      throw new NotFoundException(`Estado con ID ${id} no encontrado`);
    }
    return estado;
  }

  async updateEstadoEnvio(id: number, dto: UpdateEstadoEnvioDto): Promise<EstadoEnvio> {
    const estado = await this.findOneEstadoEnvio(id);
    if (dto.nombre && dto.nombre !== estado.nombre) {
      const existing = await this.estadoEnvioRepository.findOne({
        where: { nombre: dto.nombre },
      });
      if (existing) {
        throw new ConflictException('Ya existe un estado con este nombre');
      }
    }
    Object.assign(estado, dto);
    return this.estadoEnvioRepository.save(estado);
  }

  async removeEstadoEnvio(id: number): Promise<void> {
    const estado = await this.findOneEstadoEnvio(id);
    await this.estadoEnvioRepository.remove(estado);
  }
}