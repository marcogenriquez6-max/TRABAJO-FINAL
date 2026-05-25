import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pago } from '../pago/entities/pago.entity';
import { Envio } from '../envio/entities/envio.entity';
import { Encomienda } from '../encomienda/entities/encomienda.entity';
import { Cliente } from '../cliente/entities/cliente.entity';

@Injectable()
export class ReportesService {
  constructor(
    @InjectRepository(Pago) private pagoRepo: Repository<Pago>,
    @InjectRepository(Envio) private envioRepo: Repository<Envio>,
    @InjectRepository(Encomienda) private encomiendaRepo: Repository<Encomienda>,
    @InjectRepository(Cliente) private clienteRepo: Repository<Cliente>,
  ) {}

  async getResumen() {
    const totalClientes = await this.clienteRepo.count();
    const totalEnvios = await this.envioRepo.count();
    const totalEncomiendas = await this.encomiendaRepo.count();
    const totalPagos = await this.pagoRepo.count();
    const totalIngresos = await this.pagoRepo
      .createQueryBuilder('pago')
      .select('COALESCE(SUM(pago.monto), 0)', 'total')
      .getRawOne()
      .then(r => Number(r.total));

    return { totalClientes, totalEnvios, totalEncomiendas, totalPagos, totalIngresos };
  }

  async getIngresos() {
    return this.pagoRepo
      .createQueryBuilder('pago')
      .select('pago.metodo', 'metodo')
      .addSelect('COALESCE(SUM(pago.monto), 0)', 'monto')
      .addSelect('COUNT(pago.id)', 'cantidad')
      .groupBy('pago.metodo')
      .getRawMany();
  }

  async getEnvios() {
    return this.envioRepo
      .createQueryBuilder('envio')
      .leftJoin('envio.estado', 'estado')
      .select('estado.nombre', 'nombre')
      .addSelect('COUNT(envio.id)', 'total')
      .groupBy('estado.id')
      .addGroupBy('estado.nombre')
      .getRawMany();
  }

  async getTopClientes() {
    return this.encomiendaRepo
      .createQueryBuilder('encomienda')
      .leftJoinAndSelect('encomienda.remitente', 'remitente')
      .select('remitente.nombre', 'nombre')
      .addSelect('remitente.apellido', 'apellido')
      .addSelect('remitente.id', 'id')
      .addSelect('COUNT(encomienda.id)', 'total')
      .groupBy('remitente.id')
      .addGroupBy('remitente.nombre')
      .addGroupBy('remitente.apellido')
      .orderBy('total', 'DESC')
      .limit(10)
      .getRawMany();
  }
}
