import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EntregaService } from './entrega.service';
import { Entrega } from './entities/entrega.entity';
import { Envio } from '../envio/entities/envio.entity';
import { CreateEntregaDto } from './dtos/create-entrega.dto';
import { UpdateEntregaDto } from './dtos/update-entrega.dto';

describe('EntregaService', () => {
  let service: EntregaService;

  const mockEntregaRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
    remove: jest.fn(),
  };

  const mockEnvioRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EntregaService,
        { provide: getRepositoryToken(Entrega), useValue: mockEntregaRepository },
        { provide: getRepositoryToken(Envio), useValue: mockEnvioRepository },
      ],
    }).compile();

    service = module.get<EntregaService>(EntregaService);
    jest.clearAllMocks();
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('debe retornar todas las entregas sin paginación', async () => {
      const entregas = [{ id: 1, envioId: 1 }];
      mockEntregaRepository.find.mockResolvedValue(entregas);

      const result = await service.findAll();

      expect(result).toEqual(entregas);
      expect(mockEntregaRepository.find).toHaveBeenCalledWith({ relations: ['envio'] });
    });

    it('debe retornar entregas paginadas', async () => {
      const resultData = [{ id: 1, envioId: 1 }];
      mockEntregaRepository.findAndCount.mockResolvedValue([resultData, 1]);

      const result = await service.findAll({ page: 1, limit: 10, sortBy: 'id', order: 'ASC' as const });

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
      expect((result as any).data).toEqual(resultData);
    });
  });

  describe('findOne', () => {
    it('debe retornar una entrega por ID', async () => {
      const entrega = { id: 1, envioId: 1 };
      mockEntregaRepository.findOne.mockResolvedValue(entrega);

      const result = await service.findOne(1);

      expect(result).toEqual(entrega);
    });

    it('debe lanzar NotFoundException si no existe', async () => {
      mockEntregaRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow();
    });
  });

  describe('create', () => {
    it('debe crear una entrega', async () => {
      const dto: CreateEntregaDto = { envioId: 1, nombreRecibe: 'Juan' };
      const entrega = { id: 1, ...dto };
      mockEnvioRepository.findOne.mockResolvedValue({ id: 1 });
      mockEntregaRepository.findOne.mockResolvedValue(null);
      mockEntregaRepository.create.mockReturnValue(entrega);
      mockEntregaRepository.save.mockResolvedValue(entrega);

      const result = await service.create(dto);

      expect(result).toEqual(entrega);
    });

    it('debe lanzar NotFoundException si el envío no existe', async () => {
      const dto: CreateEntregaDto = { envioId: 999 };
      mockEnvioRepository.findOne.mockResolvedValue(null);

      await expect(service.create(dto)).rejects.toThrow();
    });

    it('debe lanzar ConflictException si el envío ya tiene entrega', async () => {
      const dto: CreateEntregaDto = { envioId: 1 };
      mockEnvioRepository.findOne.mockResolvedValue({ id: 1 });
      mockEntregaRepository.findOne.mockResolvedValue({ id: 99, envioId: 1 });

      await expect(service.create(dto)).rejects.toThrow();
    });
  });

  describe('update', () => {
    it('debe actualizar una entrega', async () => {
      const updateDto: UpdateEntregaDto = { nombreRecibe: 'Carlos' };
      const entrega = { id: 1, envioId: 1, nombreRecibe: 'Juan' };
      mockEntregaRepository.findOne.mockResolvedValue(entrega);
      mockEntregaRepository.save.mockResolvedValue({ ...entrega, ...updateDto });

      const result = await service.update(1, updateDto);

      expect(result.nombreRecibe).toBe('Carlos');
    });
  });

  describe('remove', () => {
    it('debe eliminar una entrega', async () => {
      const entrega = { id: 1, envioId: 1 };
      mockEntregaRepository.findOne.mockResolvedValue(entrega);
      mockEntregaRepository.remove.mockResolvedValue(entrega);

      await service.remove(1);

      expect(mockEntregaRepository.remove).toHaveBeenCalledWith(entrega);
    });
  });
});
