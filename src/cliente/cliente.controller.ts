import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiBody, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ClienteService } from './cliente.service';
import { CreateClienteDto } from './dtos/create-cliente.dto';
import { UpdateClienteDto } from './dtos/update-cliente.dto';
import { CreateContactoDto } from './dtos/create-contacto.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/pagination.dto';

@ApiTags('Clientes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('clientes')
export class ClienteController {
  constructor(private readonly clienteService: ClienteService) {}

  @Post()
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Crear un nuevo cliente' })
  @ApiBody({ type: CreateClienteDto })
  @ApiResponse({ status: 201, description: 'Cliente creado exitosamente' })
  @ApiResponse({ status: 409, description: 'Ya existe un cliente con esta cédula' })
  create(@Body() createClienteDto: CreateClienteDto) {
    return this.clienteService.create(createClienteDto);
  }

  @Get()
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener todos los clientes' })
  @ApiQuery({ name: 'page', type: Number, required: false, example: 1 })
  @ApiQuery({ name: 'limit', type: Number, required: false, example: 10 })
  @ApiQuery({ name: 'sortBy', type: String, required: false, example: 'id' })
  @ApiQuery({ name: 'order', type: String, required: false, example: 'ASC' })
  @ApiQuery({ name: 'search', type: String, required: false })
  @ApiResponse({ status: 200, description: 'Lista de clientes' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
    @Query('order') order?: string,
    @Query('search') search?: string,
  ) {
    if (page || limit || search) {
      return this.clienteService.findAll({ page: page || 1, limit: limit || 10, sortBy: sortBy || 'id', order: (order as 'ASC' | 'DESC') || 'ASC', search });
    }
    return this.clienteService.findAll();
  }

  @Get(':id')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener un cliente por ID' })
  @ApiParam({ name: 'id', description: 'ID del cliente', type: Number })
  @ApiResponse({ status: 200, description: 'Cliente encontrado' })
  @ApiResponse({ status: 404, description: 'Cliente no encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clienteService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Actualizar un cliente' })
  @ApiParam({ name: 'id', description: 'ID del cliente', type: Number })
  @ApiBody({ type: UpdateClienteDto })
  @ApiResponse({ status: 200, description: 'Cliente actualizado' })
  @ApiResponse({ status: 404, description: 'Cliente no encontrado' })
  @ApiResponse({ status: 409, description: 'Ya existe un cliente con esta cédula' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateClienteDto: UpdateClienteDto,
  ) {
    return this.clienteService.update(id, updateClienteDto);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar un cliente' })
  @ApiParam({ name: 'id', description: 'ID del cliente', type: Number })
  @ApiResponse({ status: 200, description: 'Cliente eliminado' })
  @ApiResponse({ status: 404, description: 'Cliente no encontrado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.clienteService.remove(id);
  }

  @Post(':clienteId/contactos')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Agregar un contacto al cliente' })
  @ApiParam({ name: 'clienteId', description: 'ID del cliente', type: Number })
  @ApiBody({ type: CreateContactoDto })
  @ApiResponse({ status: 201, description: 'Contacto creado' })
  @ApiResponse({ status: 404, description: 'Cliente no encontrado' })
  addContacto(
    @Param('clienteId', ParseIntPipe) clienteId: number,
    @Body() createContactoDto: CreateContactoDto,
  ) {
    return this.clienteService.addContacto(clienteId, createContactoDto);
  }

  @Get(':clienteId/contactos')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener todos los contactos de un cliente' })
  @ApiParam({ name: 'clienteId', description: 'ID del cliente', type: Number })
  @ApiResponse({ status: 200, description: 'Lista de contactos' })
  @ApiResponse({ status: 404, description: 'Cliente no encontrado' })
  getContactos(@Param('clienteId', ParseIntPipe) clienteId: number) {
    return this.clienteService.getContactos(clienteId);
  }

  @Delete(':clienteId/contactos/:contactoId')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar un contacto del cliente' })
  @ApiParam({ name: 'clienteId', description: 'ID del cliente', type: Number })
  @ApiParam({ name: 'contactoId', description: 'ID del contacto', type: Number })
  @ApiResponse({ status: 200, description: 'Contacto eliminado' })
  @ApiResponse({ status: 404, description: 'Cliente o contacto no encontrado' })
  removeContacto(
    @Param('clienteId', ParseIntPipe) clienteId: number,
    @Param('contactoId', ParseIntPipe) contactoId: number,
  ) {
    return this.clienteService.removeContacto(clienteId, contactoId);
  }

  @Post(':clienteId/sucursales/:sucursalId')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Asignar una sucursal al cliente' })
  @ApiParam({ name: 'clienteId', description: 'ID del cliente', type: Number })
  @ApiParam({ name: 'sucursalId', description: 'ID de la sucursal', type: Number })
  @ApiResponse({ status: 200, description: 'Sucursal asignada' })
  @ApiResponse({ status: 404, description: 'Cliente o sucursal no encontrada' })
  @ApiResponse({ status: 400, description: 'El cliente ya tiene esta sucursal asignada' })
  addSucursal(
    @Param('clienteId', ParseIntPipe) clienteId: number,
    @Param('sucursalId', ParseIntPipe) sucursalId: number,
  ) {
    return this.clienteService.addSucursal(clienteId, sucursalId);
  }

  @Delete(':clienteId/sucursales/:sucursalId')
  @Roles('admin')
  @ApiOperation({ summary: 'Quitar una sucursal del cliente' })
  @ApiParam({ name: 'clienteId', description: 'ID del cliente', type: Number })
  @ApiParam({ name: 'sucursalId', description: 'ID de la sucursal', type: Number })
  @ApiResponse({ status: 200, description: 'Sucursal quitada' })
  @ApiResponse({ status: 404, description: 'Cliente o sucursal no encontrada' })
  removeSucursal(
    @Param('clienteId', ParseIntPipe) clienteId: number,
    @Param('sucursalId', ParseIntPipe) sucursalId: number,
  ) {
    return this.clienteService.removeSucursal(clienteId, sucursalId);
  }

  @Get(':clienteId/sucursales')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener las sucursales de un cliente' })
  @ApiParam({ name: 'clienteId', description: 'ID del cliente', type: Number })
  @ApiResponse({ status: 200, description: 'Lista de sucursales' })
  @ApiResponse({ status: 404, description: 'Cliente no encontrado' })
  getSucursales(@Param('clienteId', ParseIntPipe) clienteId: number) {
    return this.clienteService.getSucursales(clienteId);
  }
}