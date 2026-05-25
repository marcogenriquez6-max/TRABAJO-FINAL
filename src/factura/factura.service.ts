import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Factura } from './entities/factura.entity';
import { Pago } from '../pago/entities/pago.entity';
import { CreateFacturaDto } from './dtos/create-factura.dto';
import { UpdateFacturaDto } from './dtos/update-factura.dto';
import { PaginationDto } from '../common/pagination.dto';

@Injectable()
export class FacturaService {
  constructor(
    @InjectRepository(Factura)
    private facturaRepository: Repository<Factura>,
    @InjectRepository(Pago)
    private pagoRepository: Repository<Pago>,
  ) {}

  async create(pagoId: number, dto: CreateFacturaDto): Promise<Factura> {
    const pago = await this.pagoRepository.findOne({
      where: { id: pagoId },
      relations: ['envio', 'envio.encomienda'],
    });
    if (!pago) throw new NotFoundException(`Pago con ID ${pagoId} no encontrado`);

    const existing = await this.facturaRepository.findOne({ where: { pagoId } });
    if (existing) throw new ConflictException('Ya existe una factura para este pago');

    const codigoEncomienda = pago.envio?.encomienda?.codigo;
    const numero = dto.numeroFactura || (codigoEncomienda ? `FAC-${codigoEncomienda}` : `FAC-${Date.now()}`);
    const factura = this.facturaRepository.create({
      numeroFactura: numero,
      pagoId,
      nit: dto.nit,
      razonSocial: dto.razonSocial,
      direccion: dto.direccion,
      subtotal: dto.subtotal,
      impuesto: dto.impuesto,
      descuento: dto.descuento,
      total: dto.total,
      codigoQr: dto.codigoQr,
      observacion: dto.observacion,
    });
    return this.facturaRepository.save(factura);
  }

  async findAll(paginationDto?: PaginationDto) {
    if (!paginationDto) {
      return this.facturaRepository.find({ relations: ['pago'] });
    }
    const { page = 1, limit = 10, sortBy = 'id', order = 'ASC', search = '' } = paginationDto;
    const [data, total] = await this.facturaRepository.findAndCount({
      relations: ['pago'],
      skip: (page - 1) * limit,
      take: limit,
      order: { [sortBy]: order },
    });
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit), hasNextPage: page < Math.ceil(total / limit), hasPreviousPage: page > 1 } };
  }

  async findOne(id: number): Promise<Factura> {
    const factura = await this.facturaRepository.findOne({
      where: { id },
      relations: [
        'pago',
        'pago.envio',
        'pago.envio.encomienda',
        'pago.envio.encomienda.remitente',
        'pago.envio.encomienda.destinatario',
        'pago.envio.sucursalOrigen',
        'pago.envio.sucursalDestino',
        'pago.envio.estado',
      ],
    });
    if (!factura) throw new NotFoundException(`Factura con ID ${id} no encontrada`);
    return factura;
  }

  async findWithDetails(): Promise<Factura[]> {
    return this.facturaRepository.find({
      relations: [
        'pago',
        'pago.envio',
        'pago.envio.encomienda',
        'pago.envio.encomienda.remitente',
        'pago.envio.encomienda.destinatario',
        'pago.envio.sucursalOrigen',
        'pago.envio.sucursalDestino',
        'pago.envio.estado',
      ],
      order: { fecha: 'DESC' },
    });
  }

  async update(id: number, dto: UpdateFacturaDto): Promise<Factura> {
    const factura = await this.facturaRepository.findOne({ where: { id }, relations: ['pago'] });
    if (!factura) throw new NotFoundException(`Factura con ID ${id} no encontrada`);
    Object.assign(factura, {
      numeroFactura: dto.numeroFactura,
      nit: dto.nit,
      razonSocial: dto.razonSocial,
      direccion: dto.direccion,
      subtotal: dto.subtotal,
      impuesto: dto.impuesto,
      descuento: dto.descuento,
      total: dto.total,
      codigoQr: dto.codigoQr,
      observacion: dto.observacion,
    });
    return this.facturaRepository.save(factura);
  }

  async remove(id: number): Promise<void> {
    const factura = await this.facturaRepository.findOne({ where: { id }, relations: ['pago'] });
    if (!factura) throw new NotFoundException(`Factura con ID ${id} no encontrada`);
    await this.facturaRepository.remove(factura);
  }
}
