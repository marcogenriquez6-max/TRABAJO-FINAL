import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { PagoService } from './pago.service';
import { Pago } from './entities/pago.entity';
import { Factura } from '../factura/entities/factura.entity';
import { Envio } from '../envio/entities/envio.entity';

describe('PagoService', () => {
  let service: PagoService;

  const mockDataSource = {
    createQueryRunner: jest.fn().mockReturnValue({
      connect: jest.fn(),
      startTransaction: jest.fn(),
      commitTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
      manager: {
        create: jest.fn(),
        save: jest.fn(),
      },
    }),
  };

  const mockPagoRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
    remove: jest.fn(),
  };

  const mockEnvioRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
  };

  const mockFacturaRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PagoService,
        { provide: DataSource, useValue: mockDataSource },
        { provide: getRepositoryToken(Pago), useValue: mockPagoRepository },
        { provide: getRepositoryToken(Envio), useValue: mockEnvioRepository },
        { provide: getRepositoryToken(Factura), useValue: mockFacturaRepository },
      ],
    }).compile();

    service = module.get<PagoService>(PagoService);
    jest.clearAllMocks();
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('createPagoConFactura', () => {
    it('debe crear pago con factura en transacción', async () => {
      const dto = {
        pago: { monto: 100, metodoPago: 'Efectivo' },
        factura: { nit: '123456789', razonSocial: 'Cliente SA' },
      };
      const envio = { id: 1, costo: 100 };
      mockEnvioRepository.findOne.mockResolvedValue(envio);
      mockPagoRepository.findOne.mockResolvedValue(null);
      mockDataSource.createQueryRunner().manager.create.mockReturnValue({ id: 1 });
      mockDataSource.createQueryRunner().manager.save.mockResolvedValue({ id: 1 });

      const result = await service.createPagoConFactura(1, dto as any);

      expect(result).toBeDefined();
      expect(mockDataSource.createQueryRunner).toHaveBeenCalled();
    });

    it('debe rechazar si el envio no existe', async () => {
      mockEnvioRepository.findOne.mockResolvedValue(null);

      await expect(
        service.createPagoConFactura(999, { pago: { monto: 100, metodoPago: 'Efectivo' } } as any),
      ).rejects.toThrow();
    });
  });

  describe('createPago', () => {
    it('debe crear un pago', async () => {
      const envio = { id: 1, costo: 100 };
      mockEnvioRepository.findOne.mockResolvedValue(envio);
      const dto = { monto: 50, metodoPago: 'QR' };
      const pago = { id: 1, ...dto, envioId: 1 };
      mockPagoRepository.create.mockReturnValue(pago);
      mockPagoRepository.save.mockResolvedValue(pago);

      const result = await service.createPago(1, dto as any);

      expect(result).toEqual(pago);
    });
  });

  describe('findAllPagos', () => {
    it('debe retornar todos los pagos', async () => {
      const pagos = [{ id: 1 }];
      mockPagoRepository.find.mockResolvedValue(pagos);

      const result = await service.findAllPagos();

      expect(result).toEqual(pagos);
    });
  });

  describe('findOnePago', () => {
    it('debe retornar un pago por ID', async () => {
      const pago = { id: 1 };
      mockPagoRepository.findOne.mockResolvedValue(pago);

      const result = await service.findOnePago(1);

      expect(result).toEqual(pago);
    });

    it('debe lanzar error si pago no existe', async () => {
      mockPagoRepository.findOne.mockResolvedValue(null);

      await expect(service.findOnePago(999)).rejects.toThrow();
    });
  });
});
