import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SucursalService } from './sucursal.service';
import { Sucursal } from './entities/sucursal.entity';
import { Empleado } from '../empleado/entities/empleado.entity';
import { CreateSucursalDto } from './dtos/create-sucursal.dto';
import { UpdateSucursalDto } from './dtos/update-sucursal.dto';

describe('SucursalService', () => {
  let service: SucursalService;

  const mockSucursalRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
    remove: jest.fn(),
  };

  const mockEmpleadoRepository = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SucursalService,
        { provide: getRepositoryToken(Sucursal), useValue: mockSucursalRepository },
        { provide: getRepositoryToken(Empleado), useValue: mockEmpleadoRepository },
      ],
    }).compile();

    service = module.get<SucursalService>(SucursalService);
    jest.clearAllMocks();
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('debe retornar todas las sucursales sin paginación', async () => {
      const sucursales = [{ id: 1, nombre: 'Central' }];
      mockSucursalRepository.find.mockResolvedValue(sucursales);

      const result = await service.findAll();

      expect(result).toEqual(sucursales);
      expect(mockSucursalRepository.find).toHaveBeenCalledWith({ relations: ['clientes', 'empleados'] });
    });

    it('debe retornar sucursales paginadas', async () => {
      const resultData = [{ id: 1, nombre: 'Central' }];
      mockSucursalRepository.findAndCount.mockResolvedValue([resultData, 1]);

      const result = await service.findAll({ page: 1, limit: 10, sortBy: 'id', order: 'ASC' as const });

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
      expect((result as any).data).toEqual(resultData);
    });
  });

  describe('findOne', () => {
    it('debe retornar una sucursal por ID', async () => {
      const sucursal = { id: 1, nombre: 'Central' };
      mockSucursalRepository.findOne.mockResolvedValue(sucursal);

      const result = await service.findOne(1);

      expect(result).toEqual(sucursal);
    });

    it('debe lanzar NotFoundException si no existe', async () => {
      mockSucursalRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow();
    });
  });

  describe('create', () => {
    it('debe crear una sucursal', async () => {
      const dto: CreateSucursalDto = { nombre: 'Central', direccion: 'Av. Principal', ciudad: 'La Paz', telefono: '+591 70123456' };
      const sucursal = { id: 1, ...dto };
      mockSucursalRepository.findOne.mockResolvedValue(null);
      mockSucursalRepository.create.mockReturnValue(sucursal);
      mockSucursalRepository.save.mockResolvedValue(sucursal);

      const result = await service.create(dto);

      expect(result).toEqual(sucursal);
    });

    it('debe lanzar ConflictException si el nombre ya existe', async () => {
      const dto: CreateSucursalDto = { nombre: 'Central', direccion: 'Av. Principal', ciudad: 'La Paz' };
      mockSucursalRepository.findOne.mockResolvedValue({ id: 1, nombre: 'Central' });

      await expect(service.create(dto)).rejects.toThrow();
    });
  });

  describe('update', () => {
    it('debe actualizar una sucursal', async () => {
      const updateDto: UpdateSucursalDto = { nombre: 'Nuevo Nombre' };
      const sucursal = { id: 1, nombre: 'Central' };
      mockSucursalRepository.findOne.mockResolvedValueOnce(sucursal);
      mockSucursalRepository.findOne.mockResolvedValueOnce(null);
      mockSucursalRepository.save.mockResolvedValue({ ...sucursal, ...updateDto });

      const result = await service.update(1, updateDto);

      expect(result.nombre).toBe('Nuevo Nombre');
    });

    it('debe lanzar ConflictException si el nuevo nombre ya existe', async () => {
      const updateDto: UpdateSucursalDto = { nombre: 'Existente' };
      const sucursal = { id: 1, nombre: 'Central' };
      mockSucursalRepository.findOne.mockResolvedValueOnce(sucursal);
      mockSucursalRepository.findOne.mockResolvedValueOnce({ id: 2, nombre: 'Existente' });

      await expect(service.update(1, updateDto)).rejects.toThrow();
    });
  });

  describe('remove', () => {
    it('debe eliminar una sucursal', async () => {
      const sucursal = { id: 1, nombre: 'Central' };
      mockSucursalRepository.findOne.mockResolvedValue(sucursal);
      mockSucursalRepository.remove.mockResolvedValue(sucursal);

      await service.remove(1);

      expect(mockSucursalRepository.remove).toHaveBeenCalledWith(sucursal);
    });
  });

  describe('getEmpleados', () => {
    it('debe retornar empleados de una sucursal', async () => {
      const empleados = [{ id: 1, nombre: 'Juan' }];
      const sucursal = { id: 1, nombre: 'Central', empleados };
      mockSucursalRepository.findOne.mockResolvedValue(sucursal);

      const result = await service.getEmpleados(1);

      expect(result).toEqual(empleados);
    });
  });
});
