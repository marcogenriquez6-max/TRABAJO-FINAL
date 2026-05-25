import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuarioService } from '../usuario/usuario.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly jwtService: JwtService,
  ) {}

  async login(nombre_usuario: string, password: string) {
    const usuario = await this.usuarioService.findByUsername(nombre_usuario);
    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    if (!usuario.estado) {
      throw new UnauthorizedException('Usuario inactivo');
    }
    const isPasswordValid = await bcrypt.compare(password, usuario.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const payload = { sub: usuario.id, username: usuario.nombre_usuario, rol: usuario.rol };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: usuario.id,
        nombre_usuario: usuario.nombre_usuario,
        rol: usuario.rol,
        estado: usuario.estado,
      },
    };
  }
}
