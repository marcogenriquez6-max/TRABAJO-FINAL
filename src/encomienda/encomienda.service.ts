import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Encomienda } from './entities/encomienda.entity';
import { DetalleEncomienda } from './entities/detalle-encomienda.entity';
import { Seguro } from './entities/seguro.entity';
import { TipoPaquete } from '../seed/entities/tipo-paquete.entity';
import { Cliente } from '../cliente/entities/cliente.entity';
import { CreateEncomiendaDto } from './dtos/create-encomienda.dto';
import { CreateEncomiendaCompletaDto } from './dtos/create-encomienda-completa.dto';
import { UpdateEncomiendaDto } from './dtos/update-encomienda.dto';
import { CreateDetalleEncomiendaDto } from './dtos/create-detalle.dto';
import { CreateDetallesEncomiendaDto } from './dtos/create-detalles-array.dto';
import { CreateSeguroDto } from './dtos/create-seguro.dto';
import { CreateTipoPaqueteDto } from './dtos/create-tipo-paquete.dto';
import { UpdateTipoPaqueteDto } from './dtos/update-tipo-paquete.dto';
import { PaginationDto } from '../common/pagination.dto';

@Injectable()
export class EncomiendaService {
  constructor(
    @InjectDataSource()
    private dataSource: DataSource,
    @InjectRepository(Encomienda)
    private encomiendaRepository: Repository<Encomienda>,
    @InjectRepository(DetalleEncomienda)
    private detalleRepository: Repository<DetalleEncomienda>,
    @InjectRepository(Seguro)
    private seguroRepository: Repository<Seguro>,
    @InjectRepository(TipoPaquete)
    private tipoPaqueteRepository: Repository<TipoPaquete>,
    @InjectRepository(Cliente)
    private clienteRepository: Repository<Cliente>,
  ) {}

  private async generarCodigo(): Promise<string> {
    const ultima = await this.encomiendaRepository
      .createQueryBuilder('e')
      .select('MAX(e.codigo)', 'max')
      .getRawOne();

    let num = 1;
    if (ultima?.max) {
      const match = ultima.max.match(/\d+$/);
      num = match ? parseInt(match[0], 10) + 1 : 1;
    }
    return `ENC${String(num).padStart(3, '0')}`;
  }

  async create(createEncomiendaDto: CreateEncomiendaDto): Promise<Encomienda> {
    const remitente = await this.clienteRepository.findOne({
      where: { id: createEncomiendaDto.remitenteId },
    });
    if (!remitente) {
      throw new NotFoundException(`Remitente con ID ${createEncomiendaDto.remitenteId} no encontrado`);
    }

    const destinatario = await this.clienteRepository.findOne({
      where: { id: createEncomiendaDto.destinatarioId },
    });
    if (!destinatario) {
      throw new NotFoundException(`Destinatario con ID ${createEncomiendaDto.destinatarioId} no encontrado`);
    }

    const codigo = createEncomiendaDto.codigo || await this.generarCodigo();
    const existingEncomienda = await this.encomiendaRepository.findOne({
      where: { codigo },
    });
    if (existingEncomienda) {
      throw new ConflictException('Ya existe una encomienda con este código de seguimiento');
    }

    const encomienda = this.encomiendaRepository.create({ ...createEncomiendaDto, codigo });
    return this.encomiendaRepository.save(encomienda);
  }

  async createCompleta(dto: CreateEncomiendaCompletaDto): Promise<Encomienda> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const remitente = await this.clienteRepository.findOne({ where: { id: dto.encomienda.remitenteId } });
      if (!remitente) throw new NotFoundException(`Remitente con ID ${dto.encomienda.remitenteId} no encontrado`);

      const destinatario = await this.clienteRepository.findOne({ where: { id: dto.encomienda.destinatarioId } });
      if (!destinatario) throw new NotFoundException(`Destinatario con ID ${dto.encomienda.destinatarioId} no encontrado`);

      const codigo = dto.encomienda.codigo || await this.generarCodigo();
      const existing = await this.encomiendaRepository.findOne({ where: { codigo } });
      if (existing) throw new ConflictException('Ya existe una encomienda con este código');

      const encomienda = queryRunner.manager.create(Encomienda, { ...dto.encomienda, codigo });
      const savedEncomienda = await queryRunner.manager.save(encomienda);

      if (dto.detalles?.length) {
        for (const detalleDto of dto.detalles) {
          const tipoPaquete = await this.tipoPaqueteRepository.findOne({ where: { id: detalleDto.tipoId } });
          if (!tipoPaquete) throw new NotFoundException(`Tipo de paquete con ID ${detalleDto.tipoId} no encontrado`);

          const detalle = queryRunner.manager.create(DetalleEncomienda, {
            ...detalleDto,
            encomiendaId: savedEncomienda.id,
          });
          await queryRunner.manager.save(detalle);
        }
      }

      if (dto.seguro) {
        const seguro = queryRunner.manager.create(Seguro, {
          ...dto.seguro,
          encomiendaId: savedEncomienda.id,
        });
        await queryRunner.manager.save(seguro);
      }

      await queryRunner.commitTransaction();
      return this.findOne(savedEncomienda.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(paginationDto?: PaginationDto) {
    if (!paginationDto) {
      return this.encomiendaRepository.find({ relations: ['remitente', 'destinatario', 'detalles', 'seguro'] });
    }
    const { page = 1, limit = 10, sortBy = 'id', order = 'ASC', search = '' } = paginationDto;
    const [data, total] = await this.encomiendaRepository.findAndCount({
      relations: ['remitente', 'destinatario', 'detalles', 'seguro'],
      skip: (page - 1) * limit,
      take: limit,
      order: { [sortBy]: order },
    });
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit), hasNextPage: page < Math.ceil(total / limit), hasPreviousPage: page > 1 } };
  }

  async findOne(id: number): Promise<Encomienda> {
    const encomienda = await this.encomiendaRepository.findOne({
      where: { id },
      relations: ['remitente', 'destinatario', 'detalles', 'seguro'],
    });

    if (!encomienda) {
      throw new NotFoundException(`Encomienda con ID ${id} no encontrada`);
    }

    return encomienda;
  }

  async update(id: number, updateEncomiendaDto: UpdateEncomiendaDto): Promise<Encomienda> {
    const encomienda = await this.findOne(id);

    delete updateEncomiendaDto.codigo;

    if (updateEncomiendaDto.remitenteId) {
      const remitente = await this.clienteRepository.findOne({
        where: { id: updateEncomiendaDto.remitenteId },
      });
      if (!remitente) {
        throw new NotFoundException(`Remitente con ID ${updateEncomiendaDto.remitenteId} no encontrado`);
      }
    }

    if (updateEncomiendaDto.destinatarioId) {
      const destinatario = await this.clienteRepository.findOne({
        where: { id: updateEncomiendaDto.destinatarioId },
      });
      if (!destinatario) {
        throw new NotFoundException(`Destinatario con ID ${updateEncomiendaDto.destinatarioId} no encontrado`);
      }
    }

    Object.assign(encomienda, updateEncomiendaDto);
    return this.encomiendaRepository.save(encomienda);
  }

  async remove(id: number): Promise<void> {
    const encomienda = await this.findOne(id);
    await this.encomiendaRepository.remove(encomienda);
  }

  async addDetalles(encomiendaId: number, createDetallesDto: CreateDetallesEncomiendaDto): Promise<DetalleEncomienda[]> {
    const encomienda = await this.findOne(encomiendaId);

    const detalles: DetalleEncomienda[] = [];

    for (const detalleDto of createDetallesDto.detalles) {
      const tipoPaquete = await this.tipoPaqueteRepository.findOne({ where: { id: detalleDto.tipoId } });
      if (!tipoPaquete) {
        throw new NotFoundException(`Tipo de paquete con ID ${detalleDto.tipoId} no encontrado`);
      }
      const detalle = this.detalleRepository.create({
        ...detalleDto,
        encomiendaId: encomienda.id,
      });
      const savedDetalle = await this.detalleRepository.save(detalle);
      detalles.push(savedDetalle);
    }

    return detalles;
  }

  async getDetalles(encomiendaId: number): Promise<DetalleEncomienda[]> {
    await this.findOne(encomiendaId);
    return this.detalleRepository.find({
      where: { encomiendaId },
    });
  }

  async addSeguro(encomiendaId: number, createSeguroDto: CreateSeguroDto): Promise<Seguro> {
    const encomienda = await this.findOne(encomiendaId);

    const existingSeguro = await this.seguroRepository.findOne({
      where: { encomiendaId },
    });
    if (existingSeguro) {
      throw new BadRequestException('Ya existe un seguro para esta encomienda');
    }

    const seguro = this.seguroRepository.create({
      ...createSeguroDto,
      encomiendaId: encomienda.id,
    });
    return this.seguroRepository.save(seguro);
  }

  async createTipoPaquete(createTipoPaqueteDto: CreateTipoPaqueteDto): Promise<TipoPaquete> {
    const existing = await this.tipoPaqueteRepository.findOne({
      where: { nombre: createTipoPaqueteDto.nombre },
    });
    if (existing) {
      throw new ConflictException('Ya existe un tipo de paquete con este nombre');
    }

    const tipoPaquete = this.tipoPaqueteRepository.create(createTipoPaqueteDto);
    return this.tipoPaqueteRepository.save(tipoPaquete);
  }

  async findAllTipoPaquete(): Promise<TipoPaquete[]> {
    return this.tipoPaqueteRepository.find();
  }

  async findOneTipoPaquete(id: number): Promise<TipoPaquete> {
    const tipoPaquete = await this.tipoPaqueteRepository.findOne({ where: { id } });
    if (!tipoPaquete) {
      throw new NotFoundException(`Tipo de paquete con ID ${id} no encontrado`);
    }
    return tipoPaquete;
  }

  async updateTipoPaquete(id: number, updateTipoPaqueteDto: UpdateTipoPaqueteDto): Promise<TipoPaquete> {
    const tipoPaquete = await this.findOneTipoPaquete(id);

    if (updateTipoPaqueteDto.nombre && updateTipoPaqueteDto.nombre !== tipoPaquete.nombre) {
      const existing = await this.tipoPaqueteRepository.findOne({
        where: { nombre: updateTipoPaqueteDto.nombre },
      });
      if (existing) {
        throw new ConflictException('Ya existe un tipo de paquete con este nombre');
      }
    }

    Object.assign(tipoPaquete, updateTipoPaqueteDto);
    return this.tipoPaqueteRepository.save(tipoPaquete);
  }

  async removeTipoPaquete(id: number): Promise<void> {
    const tipoPaquete = await this.findOneTipoPaquete(id);
    await this.tipoPaqueteRepository.remove(tipoPaquete);
  }
}