import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClienteRepository } from './repositories/cliente.repository';
import { ContactoCliente } from './entities/contacto-cliente.entity';
import { Sucursal } from '../sucursal/entities/sucursal.entity';
import { Encomienda } from '../encomienda/entities/encomienda.entity';
import { CreateClienteDto } from './dtos/create-cliente.dto';
import { UpdateClienteDto } from './dtos/update-cliente.dto';
import { CreateContactoDto } from './dtos/create-contacto.dto';
import { PaginationDto } from '../common/pagination.dto';

@Injectable()
export class ClienteService {
  constructor(
    private clienteRepository: ClienteRepository,
    @InjectRepository(ContactoCliente)
    private contactoRepository: Repository<ContactoCliente>,
    @InjectRepository(Sucursal)
    private sucursalRepository: Repository<Sucursal>,
    @InjectRepository(Encomienda)
    private encomiendaRepository: Repository<Encomienda>,
  ) {}

  async create(createClienteDto: CreateClienteDto) {
    const existingCliente = await this.clienteRepository.findByCi(createClienteDto.ci);
    if (existingCliente) {
      throw new ConflictException('Ya existe un cliente con esta cédula de identidad');
    }
    const cliente = this.clienteRepository.create(createClienteDto);
    return this.clienteRepository.save(cliente);
  }

  async findAll(paginationDto?: PaginationDto) {
    if (!paginationDto) {
      return this.clienteRepository.findWithRelations();
    }
    const { page = 1, limit = 10, sortBy = 'id', order = 'ASC', search = '' } = paginationDto;
    const [data, total] = await this.clienteRepository.findAndCount({
      relations: ['contactos', 'sucursales'],
      skip: (page - 1) * limit,
      take: limit,
      order: { [sortBy]: order },
    });
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit), hasNextPage: page < Math.ceil(total / limit), hasPreviousPage: page > 1 } };
  }

  async findOne(id: number) {
    const cliente = await this.clienteRepository.findOneWithRelations(id);
    if (!cliente) {
      throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
    }
    return cliente;
  }

  async update(id: number, updateClienteDto: UpdateClienteDto) {
    const cliente = await this.findOne(id);
    if (updateClienteDto.ci && updateClienteDto.ci !== cliente.ci) {
      const existingCliente = await this.clienteRepository.findByCi(updateClienteDto.ci);
      if (existingCliente) {
        throw new ConflictException('Ya existe un cliente con esta cédula de identidad');
      }
    }
    Object.assign(cliente, updateClienteDto);
    return this.clienteRepository.save(cliente);
  }

  async remove(id: number): Promise<void> {
    const cliente = await this.findOne(id);
    const encomiendas = await this.encomiendaRepository.find({
      where: [{ remitenteId: id }, { destinatarioId: id }],
      take: 1,
    });
    if (encomiendas.length > 0) {
      throw new ConflictException(
        'No se puede eliminar el cliente porque tiene encomiendas registradas. Elimine primero las encomiendas asociadas.'
      );
    }
    await this.clienteRepository.remove(cliente);
  }

  async addContacto(clienteId: number, createContactoDto: CreateContactoDto) {
    const cliente = await this.findOne(clienteId);
    const contacto = this.contactoRepository.create({
      ...createContactoDto,
      clienteId: cliente.id,
    });
    return this.contactoRepository.save(contacto);
  }

  async getContactos(clienteId: number) {
    await this.findOne(clienteId);
    return this.contactoRepository.find({ where: { clienteId } });
  }

  async removeContacto(clienteId: number, contactoId: number): Promise<void> {
    await this.findOne(clienteId);
    const contacto = await this.contactoRepository.findOne({
      where: { id: contactoId, clienteId },
    });
    if (!contacto) {
      throw new NotFoundException(`Contacto con ID ${contactoId} no encontrado para este cliente`);
    }
    await this.contactoRepository.remove(contacto);
  }

  async addSucursal(clienteId: number, sucursalId: number) {
    const cliente = await this.findOne(clienteId);
    const sucursal = await this.sucursalRepository.findOne({ where: { id: sucursalId } });
    if (!sucursal) {
      throw new NotFoundException(`Sucursal con ID ${sucursalId} no encontrada`);
    }
    const hasSucursal = cliente.sucursales.some((s) => s.id === sucursalId);
    if (hasSucursal) {
      throw new BadRequestException('El cliente ya tiene asignada esta sucursal');
    }
    cliente.sucursales.push(sucursal);
    return this.clienteRepository.save(cliente);
  }

  async removeSucursal(clienteId: number, sucursalId: number) {
    const cliente = await this.findOne(clienteId);
    const hasSucursal = cliente.sucursales.some((s) => s.id === sucursalId);
    if (!hasSucursal) {
      throw new NotFoundException('El cliente no tiene asignada esta sucursal');
    }
    cliente.sucursales = cliente.sucursales.filter((s) => s.id !== sucursalId);
    return this.clienteRepository.save(cliente);
  }

  async getSucursales(clienteId: number) {
    const cliente = await this.findOne(clienteId);
    return cliente.sucursales;
  }

  async search(term: string) {
    return this.clienteRepository.search(term);
  }
}
