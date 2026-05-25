import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { EstadoEnvio } from './entities/estado-envio.entity';
import { TipoPaquete } from './entities/tipo-paquete.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { Cliente } from '../cliente/entities/cliente.entity';
import { Sucursal } from '../sucursal/entities/sucursal.entity';
import { Encomienda } from '../encomienda/entities/encomienda.entity';
import { Envio } from '../envio/entities/envio.entity';
import { Pago } from '../pago/entities/pago.entity';
import { Factura } from '../factura/entities/factura.entity';
import { Seguimiento } from '../envio/entities/seguimiento.entity';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(EstadoEnvio) private estadoEnvioRepository: Repository<EstadoEnvio>,
    @InjectRepository(TipoPaquete) private tipoPaqueteRepository: Repository<TipoPaquete>,
    @InjectRepository(Usuario) private usuarioRepository: Repository<Usuario>,
    @InjectRepository(Cliente) private clienteRepository: Repository<Cliente>,
    @InjectRepository(Sucursal) private sucursalRepository: Repository<Sucursal>,
    @InjectRepository(Encomienda) private encomiendaRepository: Repository<Encomienda>,
    @InjectRepository(Envio) private envioRepository: Repository<Envio>,
    @InjectRepository(Pago) private pagoRepository: Repository<Pago>,
    @InjectRepository(Factura) private facturaRepository: Repository<Factura>,
    @InjectRepository(Seguimiento) private seguimientoRepository: Repository<Seguimiento>,
  ) {}

  async onModuleInit() {
    await this.seedEstadoEnvio();
    await this.seedTipoPaquete();
    await this.seedUsuarios();
    await this.seedClientes();
    await this.seedSucursales();
    await this.seedEncomiendas();
    await this.seedEnvios();
    await this.seedPagos();
    await this.seedFacturas();
  }

  private async seedEstadoEnvio() {
    const count = await this.estadoEnvioRepository.count();
    if (count > 0) return;
    await this.estadoEnvioRepository.save([
      { nombre: 'Registrado', descripcion: 'Envío registrado en el sistema', orden: 1 },
      { nombre: 'Recibido', descripcion: 'Paquete recibido en sucursal de origen', orden: 2 },
      { nombre: 'En revisión', descripcion: 'Paquete en proceso de revisión y clasificación', orden: 3 },
      { nombre: 'En tránsito', descripcion: 'Paquete en camino a sucursal de destino', orden: 4 },
      { nombre: 'En sucursal', descripcion: 'Paquete en sucursal de destino listo para entrega', orden: 5 },
      { nombre: 'En reparto', descripcion: 'Paquete asignado a repartidor', orden: 6 },
      { nombre: 'Entregado', descripcion: 'Paquete entregado al destinatario', orden: 7 },
    ]);
    this.logger.log('Estados de envío insertados');
  }

  private async seedTipoPaquete() {
    const count = await this.tipoPaqueteRepository.count();
    if (count > 0) return;
    await this.tipoPaqueteRepository.save([
      { nombre: 'Caja', descripcion: 'Caja de cartón' },
      { nombre: 'Sobre', descripcion: 'Documentos' },
      { nombre: 'Paquete', descripcion: 'Paquete general' },
    ]);
    this.logger.log('Tipos de paquete insertados');
  }

  private async seedUsuarios() {
    const count = await this.usuarioRepository.count();
    if (count > 0) return;
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await this.usuarioRepository.save([
      { nombre_usuario: 'admin', password: hashedPassword, rol: 'admin', estado: true },
      { nombre_usuario: 'operador1', password: hashedPassword, rol: 'operador', estado: true },
      { nombre_usuario: 'empleado1', password: hashedPassword, rol: 'empleado', estado: true },
      { nombre_usuario: 'empleado2', password: hashedPassword, rol: 'empleado', estado: true },
      { nombre_usuario: 'supervisor', password: hashedPassword, rol: 'admin', estado: true },
    ]);
    this.logger.log('Usuarios insertados');
  }

  private async seedClientes() {
    const count = await this.clienteRepository.count();
    if (count > 0) return;
    await this.clienteRepository.save([
      { ci: '12345678', nombre: 'Juan', apellido: 'Pérez', email: 'juan@example.com', telefono: '+591 70123456', direccion: 'Calle Bolívar 123, La Paz' },
      { ci: '87654321', nombre: 'María', apellido: 'García', email: 'maria@example.com', telefono: '+591 71234567', direccion: 'Av. 16 de Julio 456, La Paz' },
      { ci: '11223344', nombre: 'Carlos', apellido: 'López', email: 'carlos@example.com', telefono: '+591 72345678', direccion: 'Calle Potosí 789, Cochabamba' },
      { ci: '55667788', nombre: 'Ana', apellido: 'Martínez', email: 'ana@example.com', telefono: '+591 73456789', direccion: 'Av. Heroínas 321, Cochabamba' },
      { ci: '99887766', nombre: 'Pedro', apellido: 'Rodríguez', email: 'pedro@example.com', telefono: '+591 74567890', direccion: 'Calle España 654, Santa Cruz' },
    ]);
    this.logger.log('Clientes insertados');
  }

  private async seedSucursales() {
    const count = await this.sucursalRepository.count();
    if (count > 0) return;
    await this.sucursalRepository.save([
      { nombre: 'Sucursal Central La Paz', direccion: 'Av. 16 de Julio 1800', ciudad: 'La Paz', telefono: '+591 2 1234567' },
      { nombre: 'Sucursal Cochabamba', direccion: 'Av. Heroínas 500', ciudad: 'Cochabamba', telefono: '+591 4 1234567' },
      { nombre: 'Sucursal Santa Cruz', direccion: 'Av. San Martín 800', ciudad: 'Santa Cruz', telefono: '+591 3 1234567' },
    ]);
    this.logger.log('Sucursales insertadas');
  }

  private async seedEncomiendas() {
    const count = await this.encomiendaRepository.count();
    if (count > 0) return;
    const clientes = await this.clienteRepository.find();
    await this.encomiendaRepository.save([
      { codigo: 'ENC001', remitenteId: clientes[0].id, destinatarioId: clientes[1].id, descripcion: 'Documentos legales', peso: 0.5, valorDeclarado: 200 },
      { codigo: 'ENC002', remitenteId: clientes[1].id, destinatarioId: clientes[2].id, descripcion: 'Ropa y accesorios', peso: 3.2, valorDeclarado: 500 },
      { codigo: 'ENC003', remitenteId: clientes[2].id, destinatarioId: clientes[3].id, descripcion: 'Equipo electrónico', peso: 2.0, valorDeclarado: 1500 },
      { codigo: 'ENC004', remitenteId: clientes[3].id, destinatarioId: clientes[4].id, descripcion: 'Libros y materiales', peso: 5.0, valorDeclarado: 300 },
      { codigo: 'ENC005', remitenteId: clientes[4].id, destinatarioId: clientes[0].id, descripcion: 'Muestra comercial', peso: 1.5, valorDeclarado: 100 },
    ]);
    this.logger.log('Encomiendas insertadas');
  }

  private async seedEnvios() {
    const count = await this.envioRepository.count();
    if (count > 0) return;
    const sucursales = await this.sucursalRepository.find();
    const encomiendas = await this.encomiendaRepository.find();
    const estados = await this.estadoEnvioRepository.find();

    const envios = await this.envioRepository.save([
      { encomiendaId: encomiendas[0].id, sucursalOrigenId: sucursales[0].id, sucursalDestinoId: sucursales[1].id, estadoId: estados[2].id, costo: 35, fechaEnvio: new Date('2024-01-15'), fechaEstimada: new Date('2024-01-20') },
      { encomiendaId: encomiendas[1].id, sucursalOrigenId: sucursales[1].id, sucursalDestinoId: sucursales[2].id, estadoId: estados[1].id, costo: 45, fechaEnvio: new Date('2024-02-01'), fechaEstimada: new Date('2024-02-08') },
      { encomiendaId: encomiendas[2].id, sucursalOrigenId: sucursales[0].id, sucursalDestinoId: sucursales[2].id, estadoId: estados[0].id, costo: 55, fechaEnvio: new Date('2024-03-10'), fechaEstimada: new Date('2024-03-17') },
      { encomiendaId: encomiendas[3].id, sucursalOrigenId: sucursales[2].id, sucursalDestinoId: sucursales[0].id, estadoId: estados[1].id, costo: 40, fechaEnvio: new Date('2024-04-05'), fechaEstimada: new Date('2024-04-12') },
      { encomiendaId: encomiendas[4].id, sucursalOrigenId: sucursales[1].id, sucursalDestinoId: sucursales[0].id, estadoId: estados[0].id, costo: 30, fechaEnvio: new Date('2024-05-20'), fechaEstimada: new Date('2024-05-27') },
    ]);

    await this.seguimientoRepository.save([
      { envioId: envios[0].id, estadoId: estados[0].id, ubicacion: 'La Paz', observaciones: 'Envío registrado', fecha: new Date('2024-01-15') },
      { envioId: envios[0].id, estadoId: estados[1].id, ubicacion: 'Cochabamba', observaciones: 'En tránsito', fecha: new Date('2024-01-17') },
      { envioId: envios[0].id, estadoId: estados[2].id, ubicacion: 'Cochabamba', observaciones: 'Entregado al destinatario', fecha: new Date('2024-01-19') },
      { envioId: envios[1].id, estadoId: estados[0].id, ubicacion: 'Cochabamba', observaciones: 'Envío registrado', fecha: new Date('2024-02-01') },
      { envioId: envios[1].id, estadoId: estados[1].id, ubicacion: 'Santa Cruz', observaciones: 'En camino a destino', fecha: new Date('2024-02-05') },
    ]);
    this.logger.log('Envíos y seguimientos insertados');
  }

  private async seedPagos() {
    const count = await this.pagoRepository.count();
    if (count > 0) return;
    const envios = await this.envioRepository.find();
    await this.pagoRepository.save([
      { envioId: envios[0].id, monto: 35, metodo: 'Efectivo', fecha: new Date('2024-01-15') },
      { envioId: envios[1].id, monto: 45, metodo: 'QR', fecha: new Date('2024-02-01') },
      { envioId: envios[2].id, monto: 55, metodo: 'Tarjeta', fecha: new Date('2024-03-10') },
      { envioId: envios[3].id, monto: 40, metodo: 'Transferencia', fecha: new Date('2024-04-05') },
      { envioId: envios[4].id, monto: 30, metodo: 'Efectivo', fecha: new Date('2024-05-20') },
    ]);
    this.logger.log('Pagos insertados');
  }

  private async seedFacturas() {
    const count = await this.facturaRepository.count();
    if (count > 0) return;
    const pagos = await this.pagoRepository.find();
    await this.facturaRepository.save([
      { pagoId: pagos[0].id, numeroFactura: 'FAC-2024-001', nit: '123456789', razonSocial: 'Juan Pérez', fecha: new Date('2024-01-16') },
      { pagoId: pagos[1].id, numeroFactura: 'FAC-2024-002', nit: '987654321', razonSocial: 'María García', fecha: new Date('2024-02-02') },
      { pagoId: pagos[2].id, numeroFactura: 'FAC-2024-003', nit: '112233444', razonSocial: 'Carlos López', fecha: new Date('2024-03-11') },
    ]);
    this.logger.log('Facturas insertadas');
  }
}
