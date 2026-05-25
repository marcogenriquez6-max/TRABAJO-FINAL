import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EnvioService } from './envio.service';
import { Envio } from './entities/envio.entity';
import { Seguimiento } from './entities/seguimiento.entity';
import { Encomienda } from '../encomienda/entities/encomienda.entity';
import { Sucursal } from '../sucursal/entities/sucursal.entity';
import { EstadoEnvio } from '../seed/entities/estado-envio.entity';

describe('EnvioService', () => {
  let service: EnvioService;

  const mockEnvioRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
    remove: jest.fn(),
  };

  const mockSeguimientoRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
  };

  const mockEstadoRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  const mockEncomiendaRepository = {
    findOne: jest.fn(),
  };

  const mockSucursalRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EnvioService,
        { provide: getRepositoryToken(Envio), useValue: mockEnvioRepository },
        { provide: getRepositoryToken(Seguimiento), useValue: mockSeguimientoRepository },
        { provide: getRepositoryToken(EstadoEnvio), useValue: mockEstadoRepository },
        { provide: getRepositoryToken(Encomienda), useValue: mockEncomiendaRepository },
        { provide: getRepositoryToken(Sucursal), useValue: mockSucursalRepository },
      ],
    }).compile();

    service = module.get<EnvioService>(EnvioService);
    jest.clearAllMocks();
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('generarEnvio', () => {
    it('debe generar un envio con validaciones', async () => {
      const dto = { encomiendaId: 1, sucursalOrigenId: 1, sucursalDestinoId: 2, costo: 50 };
      mockEncomiendaRepository.findOne.mockResolvedValue({ id: 1 });
      mockSucursalRepository.findOne.mockResolvedValue({ id: 1 });
      mockEnvioRepository.findOne.mockResolvedValue(null);
      mockEstadoRepository.findOne.mockResolvedValue({ id: 1, nombre: 'Registrado' });
      mockEnvioRepository.create.mockReturnValue({ id: 1, ...dto, estadoId: 1 });
      mockEnvioRepository.save.mockResolvedValue({ id: 1, ...dto, estadoId: 1 });
      mockSeguimientoRepository.create.mockReturnValue({ id: 1 });
      mockSeguimientoRepository.save.mockResolvedValue({ id: 1 });

      const result = await service.generarEnvio(dto as any);

      expect(result).toBeDefined();
      expect(mockEncomiendaRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(mockEnvioRepository.findOne).toHaveBeenCalledWith({ where: { encomiendaId: 1 } });
    });
  });

  describe('findAll', () => {
    it('debe retornar todos los envios', async () => {
      const envios = [{ id: 1 }];
      mockEnvioRepository.find.mockResolvedValue(envios);

      const result = await service.findAll();

      expect(result).toEqual(envios);
    });
  });

  describe('findOne', () => {
    it('debe retornar un envio por ID', async () => {
      const envio = { id: 1 };
      mockEnvioRepository.findOne.mockResolvedValue(envio);

      const result = await service.findOne(1);

      expect(result).toEqual(envio);
    });
  });

  describe('addSeguimiento', () => {
    it('debe agregar un seguimiento', async () => {
      const dto = { envioId: 1, estadoId: 1, ubicacion: 'La Paz' };
      const seguimiento = { id: 1, ...dto };
      mockEnvioRepository.findOne.mockResolvedValue({ id: 1 });
      mockSeguimientoRepository.create.mockReturnValue(seguimiento);
      mockSeguimientoRepository.save.mockResolvedValue(seguimiento);

      const result = await service.addSeguimiento(1, dto as any);

      expect(result).toEqual(seguimiento);
    });
  });
});
