import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cliente } from '../cliente/entities/cliente.entity';
import { Envio } from '../envio/entities/envio.entity';
import { Pago } from '../pago/entities/pago.entity';
import { Seguimiento } from '../envio/entities/seguimiento.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Cliente) private clienteRepo: Repository<Cliente>,
    @InjectRepository(Envio) private envioRepo: Repository<Envio>,
    @InjectRepository(Pago) private pagoRepo: Repository<Pago>,
    @InjectRepository(Seguimiento) private seguimientoRepo: Repository<Seguimiento>,
  ) {}

  async getDashboard() {
    const totalClientes = await this.clienteRepo.count();
    const totalEnvios = await this.envioRepo.count();
    const totalPagos = await this.pagoRepo.count();
    const totalIngresos = await this.pagoRepo
      .createQueryBuilder('pago')
      .select('COALESCE(SUM(pago.monto), 0)', 'total')
      .getRawOne()
      .then(r => Number(r.total));

    return { totalClientes, totalEnvios, totalPagos, totalIngresos };
  }

  async getActividadReciente() {
    return this.seguimientoRepo.find({
      relations: ['envio', 'estado'],
      order: { fecha: 'DESC' },
      take: 10,
    });
  }

  async getIngresosPorMetodo() {
    return this.pagoRepo
      .createQueryBuilder('pago')
      .select('pago.metodo', 'metodo')
      .addSelect('COALESCE(SUM(pago.monto), 0)', 'monto')
      .groupBy('pago.metodo')
      .getRawMany();
  }

  async getEnviosPorEstado() {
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
    const encomiendaRepo = this.clienteRepo.manager.getRepository('encomienda');
    return encomiendaRepo
      .createQueryBuilder('encomienda')
      .leftJoinAndSelect('encomienda.remitente', 'remitente')
      .select('remitente.nombre', 'nombre')
      .addSelect('remitente.apellido', 'apellido')
      .addSelect('COUNT(encomienda.id)', 'total')
      .groupBy('remitente.id')
      .addGroupBy('remitente.nombre')
      .addGroupBy('remitente.apellido')
      .orderBy('total', 'DESC')
      .limit(5)
      .getRawMany();
  }
}
