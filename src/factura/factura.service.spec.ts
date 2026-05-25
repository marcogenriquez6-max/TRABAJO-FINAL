import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FacturaService } from './factura.service';
import { Factura } from './entities/factura.entity';
import { Pago } from '../pago/entities/pago.entity';
import { CreateFacturaDto } from './dtos/create-factura.dto';
import { UpdateFacturaDto } from './dtos/update-factura.dto';

describe('FacturaService', () => {
  let service: FacturaService;

  const mockFacturaRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
    remove: jest.fn(),
  };

  const mockPagoRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FacturaService,
        { provide: getRepositoryToken(Factura), useValue: mockFacturaRepository },
        { provide: getRepositoryToken(Pago), useValue: mockPagoRepository },
      ],
    }).compile();

    service = module.get<FacturaService>(FacturaService);
    jest.clearAllMocks();
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('debe retornar todas las facturas sin paginación', async () => {
      const facturas = [{ id: 1, numeroFactura: 'F001', pagoId: 1 }];
      mockFacturaRepository.find.mockResolvedValue(facturas);

      const result = await service.findAll();

      expect(result).toEqual(facturas);
      expect(mockFacturaRepository.find).toHaveBeenCalledWith({ relations: ['pago'] });
    });

    it('debe retornar facturas paginadas', async () => {
      const resultData = [{ id: 1, numeroFactura: 'F001' }];
      mockFacturaRepository.findAndCount.mockResolvedValue([resultData, 1]);

      const result = await service.findAll({ page: 1, limit: 10, sortBy: 'id', order: 'ASC' as const });

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
      expect((result as any).data).toEqual(resultData);
    });
  });

  describe('findOne', () => {
    it('debe retornar una factura por ID', async () => {
      const factura = { id: 1, numeroFactura: 'F001' };
      mockFacturaRepository.findOne.mockResolvedValue(factura);

      const result = await service.findOne(1);

      expect(result).toEqual(factura);
    });

    it('debe lanzar NotFoundException si no existe', async () => {
      mockFacturaRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow();
    });
  });

  describe('create', () => {
    it('debe crear una factura con número generado', async () => {
      const dto: CreateFacturaDto = { nit: '123456', razonSocial: 'Empresa SRL' };
      const factura = { id: 1, numeroFactura: 'FAC-123', pagoId: 1, nit: '123456', razonSocial: 'Empresa SRL' };
      mockPagoRepository.findOne.mockResolvedValue({ id: 1 });
      mockFacturaRepository.findOne.mockResolvedValue(null);
      mockFacturaRepository.create.mockReturnValue(factura);
      mockFacturaRepository.save.mockResolvedValue(factura);

      const result = await service.create(1, dto);

      expect(result).toEqual(factura);
    });

    it('debe crear una factura con número de factura específico', async () => {
      const dto: CreateFacturaDto = { numeroFactura: 'FAC-001', nit: '123456', razonSocial: 'Empresa SRL' };
      const factura = { id: 1, numeroFactura: 'FAC-001', pagoId: 1, nit: '123456', razonSocial: 'Empresa SRL' };
      mockPagoRepository.findOne.mockResolvedValue({ id: 1 });
      mockFacturaRepository.findOne.mockResolvedValue(null);
      mockFacturaRepository.create.mockReturnValue(factura);
      mockFacturaRepository.save.mockResolvedValue(factura);

      const result = await service.create(1, dto);

      expect(result.numeroFactura).toBe('FAC-001');
    });

    it('debe lanzar NotFoundException si el pago no existe', async () => {
      const dto: CreateFacturaDto = {};
      mockPagoRepository.findOne.mockResolvedValue(null);

      await expect(service.create(999, dto)).rejects.toThrow();
    });

    it('debe lanzar ConflictException si ya existe una factura para el pago', async () => {
      const dto: CreateFacturaDto = {};
      mockPagoRepository.findOne.mockResolvedValue({ id: 1 });
      mockFacturaRepository.findOne.mockResolvedValue({ id: 99, pagoId: 1 });

      await expect(service.create(1, dto)).rejects.toThrow();
    });
  });

  describe('update', () => {
    it('debe actualizar una factura', async () => {
      const updateDto: UpdateFacturaDto = { nit: '999999' };
      const factura = { id: 1, numeroFactura: 'F001', nit: '123456', razonSocial: 'Empresa SRL' };
      mockFacturaRepository.findOne.mockResolvedValue(factura);
      mockFacturaRepository.save.mockResolvedValue({ ...factura, nit: '999999' });

      const result = await service.update(1, updateDto);

      expect(result.nit).toBe('999999');
    });
  });

  describe('remove', () => {
    it('debe eliminar una factura', async () => {
      const factura = { id: 1, numeroFactura: 'F001' };
      mockFacturaRepository.findOne.mockResolvedValue(factura);
      mockFacturaRepository.remove.mockResolvedValue(factura);

      await service.remove(1);

      expect(mockFacturaRepository.remove).toHaveBeenCalledWith(factura);
    });
  });
});
