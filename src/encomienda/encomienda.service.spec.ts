import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { EncomiendaService } from './encomienda.service';
import { Encomienda } from './entities/encomienda.entity';
import { DetalleEncomienda } from './entities/detalle-encomienda.entity';
import { Seguro } from './entities/seguro.entity';
import { TipoPaquete } from '../seed/entities/tipo-paquete.entity';
import { Cliente } from '../cliente/entities/cliente.entity';

describe('EncomiendaService', () => {
  let service: EncomiendaService;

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

  const mockEncomiendaRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
    remove: jest.fn(),
  };

  const mockDetalleRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
  };

  const mockSeguroRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
  };

  const mockTipoPaqueteRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  const mockClienteRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EncomiendaService,
        { provide: DataSource, useValue: mockDataSource },
        { provide: getRepositoryToken(Encomienda), useValue: mockEncomiendaRepository },
        { provide: getRepositoryToken(DetalleEncomienda), useValue: mockDetalleRepository },
        { provide: getRepositoryToken(Seguro), useValue: mockSeguroRepository },
        { provide: getRepositoryToken(TipoPaquete), useValue: mockTipoPaqueteRepository },
        { provide: getRepositoryToken(Cliente), useValue: mockClienteRepository },
      ],
    }).compile();

    service = module.get<EncomiendaService>(EncomiendaService);
    jest.clearAllMocks();
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debe crear una encomienda', async () => {
      const dto = { codigo: 'ENC001', remitenteId: 1, destinatarioId: 2 as any };
      const encomienda = { id: 1, ...dto };
      mockClienteRepository.findOne.mockResolvedValue({ id: 1 });
      mockEncomiendaRepository.findOne.mockResolvedValue(null);
      mockEncomiendaRepository.create.mockReturnValue(encomienda);
      mockEncomiendaRepository.save.mockResolvedValue(encomienda);

      const result = await service.create(dto as any);

      expect(result).toEqual(encomienda);
    });
  });

  describe('findAll', () => {
    it('debe retornar todas las encomiendas', async () => {
      const encomiendas = [{ id: 1 }];
      mockEncomiendaRepository.find.mockResolvedValue(encomiendas);

      const result = await service.findAll();

      expect(result).toEqual(encomiendas);
    });
  });

  describe('findOne', () => {
    it('debe retornar una encomienda por ID', async () => {
      const encomienda = { id: 1 };
      mockEncomiendaRepository.findOne.mockResolvedValue(encomienda);

      const result = await service.findOne(1);

      expect(result).toEqual(encomienda);
    });
  });

  describe('createCompleta', () => {
    it('debe crear encomienda con detalles y seguro en transacción', async () => {
      const dto = {
        encomienda: { codigo: 'ENC002', remitenteId: 1, destinatarioId: 2 },
        detalles: [{ tipoId: 1, cantidad: 2 }],
        seguro: { monto: 100, descripcion: 'Seguro básico' },
      };
      mockClienteRepository.findOne.mockResolvedValue({ id: 1 });
      mockEncomiendaRepository.findOne
        .mockResolvedValueOnce(null)  // check codigo unique
        .mockResolvedValueOnce({ id: 1, codigo: 'ENC002', remitenteId: 1, destinatarioId: 2 }); // after save
      mockTipoPaqueteRepository.findOne.mockResolvedValue({ id: 1 });
      mockDataSource.createQueryRunner().manager.create.mockReturnValue({ id: 1 });
      mockDataSource.createQueryRunner().manager.save.mockResolvedValue({ id: 1 });

      const result = await service.createCompleta(dto as any);

      expect(result).toBeDefined();
      expect(mockDataSource.createQueryRunner).toHaveBeenCalled();
    });
  });
});
