import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Pago } from './entities/pago.entity';
import { Envio } from '../envio/entities/envio.entity';
import { Factura } from '../factura/entities/factura.entity';
import { CreatePagoDto } from './dtos/create-pago.dto';
import { CreatePagoConFacturaDto } from './dtos/create-pago-con-factura.dto';
import { UpdatePagoDto } from './dtos/update-pago.dto';
import { PaginationDto } from '../common/pagination.dto';

@Injectable()
export class PagoService {
  constructor(
    @InjectDataSource()
    private dataSource: DataSource,
    @InjectRepository(Pago)
    private pagoRepository: Repository<Pago>,
    @InjectRepository(Envio)
    private envioRepository: Repository<Envio>,
    @InjectRepository(Factura)
    private facturaRepository: Repository<Factura>,
  ) {}

  async createPago(envioId: number, createPagoDto: CreatePagoDto): Promise<Pago> {
    const envio = await this.envioRepository.findOne({
      where: { id: envioId },
    });
    if (!envio) {
      throw new NotFoundException(`Envío con ID ${envioId} no encontrado`);
    }

    if (createPagoDto.monto <= 0) {
      throw new ConflictException('El monto debe ser mayor a 0');
    }

    const pago = this.pagoRepository.create({
      ...createPagoDto,
      envioId,
    });
    return this.pagoRepository.save(pago);
  }

  async createPagoConFactura(envioId: number, dto: CreatePagoConFacturaDto): Promise<{ pago: Pago; factura?: Factura }> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const envio = await this.envioRepository.findOne({
        where: { id: envioId },
        relations: ['encomienda'],
      });
      if (!envio) throw new NotFoundException(`Envío con ID ${envioId} no encontrado`);

      if (dto.pago.monto <= 0) throw new ConflictException('El monto debe ser mayor a 0');

      const pago = queryRunner.manager.create(Pago, { ...dto.pago, envioId });
      const savedPago = await queryRunner.manager.save(pago);

      let factura: Factura | undefined;
      if (dto.factura) {
        const existing = await this.facturaRepository.findOne({ where: { pagoId: savedPago.id } });
        if (existing) throw new ConflictException('Ya existe una factura para este pago');

        const codigoEncomienda = envio.encomienda?.codigo;
        const numero = dto.factura.numeroFactura || (codigoEncomienda ? `FAC-${codigoEncomienda}` : `FAC-${Date.now()}`);
        factura = queryRunner.manager.create(Factura, {
          numeroFactura: numero,
          nit: dto.factura.nit,
          razonSocial: dto.factura.razonSocial,
          direccion: dto.factura.direccion,
          subtotal: dto.factura.subtotal,
          impuesto: dto.factura.impuesto,
          descuento: dto.factura.descuento,
          total: dto.factura.total,
          codigoQr: dto.factura.codigoQr,
          observacion: dto.factura.observacion,
          pagoId: savedPago.id,
        });
        factura = await queryRunner.manager.save(factura);
      }

      await queryRunner.commitTransaction();
      return { pago: savedPago, factura };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAllPagos(paginationDto?: PaginationDto) {
    if (!paginationDto) {
      return this.pagoRepository.find({ relations: ['envio'] });
    }
    const { page = 1, limit = 10, sortBy = 'id', order = 'ASC', search = '' } = paginationDto;
    const [data, total] = await this.pagoRepository.findAndCount({
      relations: ['envio'],
      skip: (page - 1) * limit,
      take: limit,
      order: { [sortBy]: order },
    });
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit), hasNextPage: page < Math.ceil(total / limit), hasPreviousPage: page > 1 } };
  }

  async findOnePago(id: number): Promise<Pago> {
    const pago = await this.pagoRepository.findOne({
      where: { id },
      relations: ['envio'],
    });
    if (!pago) {
      throw new NotFoundException(`Pago con ID ${id} no encontrado`);
    }
    return pago;
  }

  async updatePago(id: number, updatePagoDto: UpdatePagoDto): Promise<Pago> {
    const pago = await this.findOnePago(id);
    Object.assign(pago, updatePagoDto);
    return this.pagoRepository.save(pago);
  }

  async removePago(id: number): Promise<void> {
    const pago = await this.findOnePago(id);
    await this.pagoRepository.remove(pago);
  }
}