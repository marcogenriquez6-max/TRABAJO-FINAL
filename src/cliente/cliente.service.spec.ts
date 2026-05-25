import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClienteService } from './cliente.service';
import { ClienteRepository } from './repositories/cliente.repository';
import { Cliente } from './entities/cliente.entity';
import { ContactoCliente } from './entities/contacto-cliente.entity';
import { Sucursal } from '../sucursal/entities/sucursal.entity';

describe('ClienteService', () => {
  let service: ClienteService;

  const mockClienteRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
    findWithRelations: jest.fn(),
    findOneWithRelations: jest.fn(),
    findByCi: jest.fn(),
  };

  const mockContactoRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  const mockSucursalRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClienteService,
        { provide: ClienteRepository, useValue: mockClienteRepository },
        { provide: getRepositoryToken(ContactoCliente), useValue: mockContactoRepository },
        { provide: getRepositoryToken(Sucursal), useValue: mockSucursalRepository },
      ],
    }).compile();

    service = module.get<ClienteService>(ClienteService);
    jest.clearAllMocks();
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('debe retornar todos los clientes', async () => {
      const clientes = [{ id: 1, nombre: 'Juan' }];
      mockClienteRepository.findWithRelations.mockResolvedValue(clientes);

      const result = await service.findAll();

      expect(result).toEqual(clientes);
    });
  });

  describe('findOne', () => {
    it('debe retornar un cliente por ID', async () => {
      const cliente = { id: 1, nombre: 'Juan' };
      mockClienteRepository.findOneWithRelations.mockResolvedValue(cliente);

      const result = await service.findOne(1);

      expect(result).toEqual(cliente);
    });

    it('debe lanzar NotFoundException si no existe', async () => {
      mockClienteRepository.findOneWithRelations.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow();
    });
  });

  describe('create', () => {
    it('debe crear un cliente', async () => {
      const createDto = { nombre: 'Juan', apellido: 'Perez', ci: '999999' };
      const cliente = { id: 1, ...createDto };
      mockClienteRepository.findByCi.mockResolvedValue(null);
      mockClienteRepository.create.mockReturnValue(cliente);
      mockClienteRepository.save.mockResolvedValue(cliente);

      const result = await service.create(createDto as any);

      expect(result).toHaveProperty('id');
    });

    it('debe lanzar ConflictException si el CI ya existe', async () => {
      const createDto = { nombre: 'Juan', apellido: 'Perez', ci: '12345678' };
      mockClienteRepository.findByCi.mockResolvedValue({ id: 1, ci: '12345678' });

      await expect(service.create(createDto as any)).rejects.toThrow();
    });
  });

  describe('update', () => {
    it('debe actualizar un cliente', async () => {
      const updateDto = { nombre: 'Carlos' };
      const cliente = { id: 1, nombre: 'Carlos' };
      mockClienteRepository.findOneWithRelations.mockResolvedValue(cliente);
      mockClienteRepository.save.mockResolvedValue(cliente);

      const result = await service.update(1, updateDto as any);

      expect(result.nombre).toBe('Carlos');
    });
  });

  describe('remove', () => {
    it('debe eliminar un cliente', async () => {
      const cliente = { id: 1, nombre: 'Juan' };
      mockClienteRepository.findOneWithRelations.mockResolvedValue(cliente);
      mockClienteRepository.remove.mockResolvedValue(cliente);

      await service.remove(1);

      expect(mockClienteRepository.remove).toHaveBeenCalledWith(cliente);
    });
  });
});
