import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmpleadoService } from './empleado.service';
import { Empleado } from './entities/empleado.entity';
import { Sucursal } from '../sucursal/entities/sucursal.entity';
import { CreateEmpleadoDto } from './dtos/create-empleado.dto';
import { UpdateEmpleadoDto } from './dtos/update-empleado.dto';

describe('EmpleadoService', () => {
  let service: EmpleadoService;

  const mockEmpleadoRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
    remove: jest.fn(),
  };

  const mockSucursalRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmpleadoService,
        { provide: getRepositoryToken(Empleado), useValue: mockEmpleadoRepository },
        { provide: getRepositoryToken(Sucursal), useValue: mockSucursalRepository },
      ],
    }).compile();

    service = module.get<EmpleadoService>(EmpleadoService);
    jest.clearAllMocks();
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('debe retornar todos los empleados sin paginación', async () => {
      const empleados = [{ id: 1, nombre: 'Juan', sucursal: { id: 1 } }];
      mockEmpleadoRepository.find.mockResolvedValue(empleados);

      const result = await service.findAll();

      expect(result).toEqual(empleados);
      expect(mockEmpleadoRepository.find).toHaveBeenCalledWith({ relations: ['sucursal'] });
    });

    it('debe retornar empleados paginados', async () => {
      const resultData = [{ id: 1, nombre: 'Juan' }];
      mockEmpleadoRepository.findAndCount.mockResolvedValue([resultData, 1]);

      const result = await service.findAll({ page: 1, limit: 10, sortBy: 'id', order: 'ASC' as const });

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
      expect((result as any).data).toEqual(resultData);
    });
  });

  describe('findOne', () => {
    it('debe retornar un empleado por ID', async () => {
      const empleado = { id: 1, nombre: 'Juan' };
      mockEmpleadoRepository.findOne.mockResolvedValue(empleado);

      const result = await service.findOne(1);

      expect(result).toEqual(empleado);
    });

    it('debe lanzar NotFoundException si no existe', async () => {
      mockEmpleadoRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow();
    });
  });

  describe('create', () => {
    it('debe crear un empleado sin sucursal', async () => {
      const dto: CreateEmpleadoDto = { nombre: 'Juan', apellido: 'Perez', cargo: 'Repartidor' };
      const empleado = { id: 1, ...dto };
      mockEmpleadoRepository.create.mockReturnValue(empleado);
      mockEmpleadoRepository.save.mockResolvedValue(empleado);

      const result = await service.create(dto);

      expect(result).toEqual(empleado);
    });

    it('debe crear un empleado con sucursal válida', async () => {
      const dto: CreateEmpleadoDto = { nombre: 'Juan', apellido: 'Perez', cargo: 'Repartidor', sucursalId: 1 };
      const empleado = { id: 1, ...dto };
      mockSucursalRepository.findOne.mockResolvedValue({ id: 1 });
      mockEmpleadoRepository.create.mockReturnValue(empleado);
      mockEmpleadoRepository.save.mockResolvedValue(empleado);

      const result = await service.create(dto);

      expect(result).toEqual(empleado);
    });

    it('debe lanzar NotFoundException si la sucursal no existe', async () => {
      const dto: CreateEmpleadoDto = { nombre: 'Juan', apellido: 'Perez', cargo: 'Repartidor', sucursalId: 999 };
      mockSucursalRepository.findOne.mockResolvedValue(null);

      await expect(service.create(dto)).rejects.toThrow();
    });
  });

  describe('update', () => {
    it('debe actualizar un empleado', async () => {
      const updateDto: UpdateEmpleadoDto = { nombre: 'Carlos' };
      const empleado = { id: 1, nombre: 'Juan' };
      mockEmpleadoRepository.findOne.mockResolvedValue(empleado);
      mockEmpleadoRepository.save.mockResolvedValue({ ...empleado, ...updateDto });

      const result = await service.update(1, updateDto);

      expect(result.nombre).toBe('Carlos');
    });

    it('debe actualizar un empleado con nueva sucursal', async () => {
      const updateDto: UpdateEmpleadoDto = { sucursalId: 2 };
      const empleado = { id: 1, nombre: 'Juan', sucursalId: 1 };
      mockEmpleadoRepository.findOne.mockResolvedValue(empleado);
      mockSucursalRepository.findOne.mockResolvedValue({ id: 2 });
      mockEmpleadoRepository.save.mockResolvedValue({ ...empleado, ...updateDto });

      const result = await service.update(1, updateDto);

      expect(result.sucursalId).toBe(2);
    });

    it('debe lanzar NotFoundException si la nueva sucursal no existe', async () => {
      const updateDto: UpdateEmpleadoDto = { sucursalId: 999 };
      const empleado = { id: 1, nombre: 'Juan' };
      mockEmpleadoRepository.findOne.mockResolvedValue(empleado);
      mockSucursalRepository.findOne.mockResolvedValue(null);

      await expect(service.update(1, updateDto)).rejects.toThrow();
    });
  });

  describe('remove', () => {
    it('debe eliminar un empleado', async () => {
      const empleado = { id: 1, nombre: 'Juan' };
      mockEmpleadoRepository.findOne.mockResolvedValue(empleado);
      mockEmpleadoRepository.remove.mockResolvedValue(empleado);

      await service.remove(1);

      expect(mockEmpleadoRepository.remove).toHaveBeenCalledWith(empleado);
    });
  });
});
