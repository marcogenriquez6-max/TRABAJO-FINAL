import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Entrega } from './entities/entrega.entity';
import { Envio } from '../envio/entities/envio.entity';
import { CreateEntregaDto } from './dtos/create-entrega.dto';
import { UpdateEntregaDto } from './dtos/update-entrega.dto';
import { PaginationDto } from '../common/pagination.dto';

@Injectable()
export class EntregaService {
  constructor(
    @InjectRepository(Entrega)
    private entregaRepository: Repository<Entrega>,
    @InjectRepository(Envio)
    private envioRepository: Repository<Envio>,
  ) {}

  async create(dto: CreateEntregaDto): Promise<Entrega> {
    const envio = await this.envioRepository.findOne({ where: { id: dto.envioId } });
    if (!envio) throw new NotFoundException(`Envío con ID ${dto.envioId} no encontrado`);

    const existing = await this.entregaRepository.findOne({ where: { envioId: dto.envioId } });
    if (existing) throw new ConflictException('Ya existe una entrega para este envío');

    const entrega = this.entregaRepository.create(dto);
    return this.entregaRepository.save(entrega);
  }

  async findAll(paginationDto?: PaginationDto) {
    if (!paginationDto) {
      return this.entregaRepository.find({ relations: ['envio'] });
    }
    const { page = 1, limit = 10, sortBy = 'id', order = 'ASC', search = '' } = paginationDto;
    const [data, total] = await this.entregaRepository.findAndCount({
      relations: ['envio'],
      skip: (page - 1) * limit,
      take: limit,
      order: { [sortBy]: order },
    });
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit), hasNextPage: page < Math.ceil(total / limit), hasPreviousPage: page > 1 } };
  }

  async findOne(id: number): Promise<Entrega> {
    const entrega = await this.entregaRepository.findOne({ where: { id }, relations: ['envio'] });
    if (!entrega) throw new NotFoundException(`Entrega con ID ${id} no encontrada`);
    return entrega;
  }

  async update(id: number, dto: UpdateEntregaDto): Promise<Entrega> {
    const entrega = await this.findOne(id);
    Object.assign(entrega, dto);
    return this.entregaRepository.save(entrega);
  }

  async remove(id: number): Promise<void> {
    const entrega = await this.findOne(id);
    await this.entregaRepository.remove(entrega);
  }
}
