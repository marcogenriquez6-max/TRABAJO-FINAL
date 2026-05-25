import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UsuarioService } from '../usuario/usuario.service';

jest.mock('bcrypt', () => ({
  compare: jest.fn().mockResolvedValue(true),
}));

import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;

  const mockUsuarioService = {
    findByUsername: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsuarioService, useValue: mockUsuarioService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    it('debe retornar token y datos de usuario para credenciales válidas', async () => {
      const usuario = { id: 1, nombre_usuario: 'admin', password: 'hashed', rol: 'admin', estado: true };
      mockUsuarioService.findByUsername.mockResolvedValue(usuario);
      mockJwtService.sign.mockReturnValue('jwt-token');

      const result = await service.login('admin', 'password123');

      expect(result).toHaveProperty('access_token', 'jwt-token');
      expect(result).toHaveProperty('user');
      expect(result.user).toEqual({ id: 1, nombre_usuario: 'admin', rol: 'admin', estado: true });
    });

    it('debe lanzar UnauthorizedException si el usuario no existe', async () => {
      mockUsuarioService.findByUsername.mockResolvedValue(null);

      await expect(service.login('unknown', 'password123')).rejects.toThrow();
    });

    it('debe lanzar UnauthorizedException si el usuario está inactivo', async () => {
      const usuario = { id: 1, nombre_usuario: 'inactive', password: 'hashed', rol: 'user', estado: false };
      mockUsuarioService.findByUsername.mockResolvedValue(usuario);

      await expect(service.login('inactive', 'password123')).rejects.toThrow();
    });

    it('debe lanzar UnauthorizedException si la contraseña es inválida', async () => {
      const usuario = { id: 1, nombre_usuario: 'admin', password: 'hashed', rol: 'admin', estado: true };
      mockUsuarioService.findByUsername.mockResolvedValue(usuario);
      (bcrypt.compare as jest.Mock).mockResolvedValueOnce(false);

      await expect(service.login('admin', 'wrong-password')).rejects.toThrow();
    });
  });
});
