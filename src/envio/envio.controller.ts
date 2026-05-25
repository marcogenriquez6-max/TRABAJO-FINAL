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
import { EnvioService } from './envio.service';
import { CreateEnvioDto } from './dtos/create-envio.dto';
import { UpdateEnvioDto } from './dtos/update-envio.dto';
import { CreateSeguimientoDto } from './dtos/create-seguimiento.dto';
import { UpdateSeguimientoDto } from './dtos/update-seguimiento.dto';
import { CreateEstadoEnvioDto } from './dtos/create-estado-envio.dto';
import { UpdateEstadoEnvioDto } from './dtos/update-estado-envio.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Envíos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('envios')
export class EnvioController {
  constructor(private readonly envioService: EnvioService) {}

  @Post('generar')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Generar un nuevo envío' })
  @ApiBody({ type: CreateEnvioDto })
  @ApiResponse({ status: 201, description: 'Envío generado exitosamente' })
  @ApiResponse({ status: 404, description: 'Encomienda o sucursal no encontrada' })
  @ApiResponse({ status: 409, description: 'Ya existe un envío para esta encomienda' })
  generar(@Body() createEnvioDto: CreateEnvioDto) {
    return this.envioService.generarEnvio(createEnvioDto);
  }

  @Get()
  @Roles('admin', 'operador', 'empleado')
  @ApiOperation({ summary: 'Obtener todos los envíos' })
  @ApiQuery({ name: 'page', type: Number, required: false, example: 1 })
  @ApiQuery({ name: 'limit', type: Number, required: false, example: 10 })
  @ApiQuery({ name: 'sortBy', type: String, required: false, example: 'id' })
  @ApiQuery({ name: 'order', type: String, required: false, example: 'ASC' })
  @ApiQuery({ name: 'search', type: String, required: false })
  @ApiResponse({ status: 200, description: 'Lista de envíos' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
    @Query('order') order?: string,
    @Query('search') search?: string,
  ) {
    if (page || limit || search) {
      return this.envioService.findAll({ page: page || 1, limit: limit || 10, sortBy: sortBy || 'id', order: (order as 'ASC' | 'DESC') || 'ASC', search });
    }
    return this.envioService.findAll();
  }

  @Get(':id')
  @Roles('admin', 'operador', 'empleado')
  @ApiOperation({ summary: 'Obtener un envío por ID' })
  @ApiParam({ name: 'id', description: 'ID del envío', type: Number })
  @ApiResponse({ status: 200, description: 'Envío encontrado' })
  @ApiResponse({ status: 404, description: 'Envío no encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.envioService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Actualizar un envío' })
  @ApiParam({ name: 'id', description: 'ID del envío', type: Number })
  @ApiBody({ type: UpdateEnvioDto })
  @ApiResponse({ status: 200, description: 'Envío actualizado' })
  @ApiResponse({ status: 404, description: 'Envío o sucursal no encontrado' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEnvioDto: UpdateEnvioDto,
  ) {
    return this.envioService.update(id, updateEnvioDto);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar un envío' })
  @ApiParam({ name: 'id', description: 'ID del envío', type: Number })
  @ApiResponse({ status: 200, description: 'Envío eliminado' })
  @ApiResponse({ status: 404, description: 'Envío no encontrado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.envioService.remove(id);
  }

  @Patch(':id/estado')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Actualizar estado del envío' })
  @ApiParam({ name: 'id', description: 'ID del envío', type: Number })
  @ApiResponse({ status: 200, description: 'Estado actualizado y seguimiento registrado' })
  @ApiResponse({ status: 404, description: 'Envío o estado no encontrado' })
  updateEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body('estadoId') estadoId: number,
  ) {
    return this.envioService.updateEstado(id, estadoId);
  }

  @Get(':id/seguimientos')
  @Roles('admin', 'operador', 'empleado')
  @ApiOperation({ summary: 'Obtener historial de seguimientos de un envío' })
  @ApiParam({ name: 'id', description: 'ID del envío', type: Number })
  @ApiResponse({ status: 200, description: 'Lista de seguimientos' })
  @ApiResponse({ status: 404, description: 'Envío no encontrado' })
  getSeguimientos(@Param('id', ParseIntPipe) id: number) {
    return this.envioService.getSeguimientos(id);
  }
}

@ApiTags('Seguimientos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('seguimientos')
export class SeguimientoController {
  constructor(private readonly envioService: EnvioService) {}

  @Post()
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Crear un nuevo seguimiento' })
  @ApiBody({ type: CreateSeguimientoDto })
  @ApiResponse({ status: 201, description: 'Seguimiento creado' })
  @ApiResponse({ status: 404, description: 'Envío o estado no encontrado' })
  create(@Body() createSeguimientoDto: CreateSeguimientoDto) {
    return this.envioService.createSeguimiento(createSeguimientoDto);
  }

  @Get()
  @Roles('admin', 'operador', 'empleado')
  @ApiOperation({ summary: 'Obtener todos los seguimientos' })
  @ApiResponse({ status: 200, description: 'Lista de seguimientos' })
  findAll() {
    return this.envioService.findAllSeguimiento();
  }

  @Get(':id')
  @Roles('admin', 'operador', 'empleado')
  @ApiOperation({ summary: 'Obtener un seguimiento por ID' })
  @ApiParam({ name: 'id', description: 'ID del seguimiento', type: Number })
  @ApiResponse({ status: 200, description: 'Seguimiento encontrado' })
  @ApiResponse({ status: 404, description: 'Seguimiento no encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.envioService.findOneSeguimiento(id);
  }

  @Patch(':id')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Actualizar un seguimiento' })
  @ApiParam({ name: 'id', description: 'ID del seguimiento', type: Number })
  @ApiBody({ type: UpdateSeguimientoDto })
  @ApiResponse({ status: 200, description: 'Seguimiento actualizado' })
  @ApiResponse({ status: 404, description: 'Seguimiento o estado no encontrado' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSeguimientoDto: UpdateSeguimientoDto,
  ) {
    return this.envioService.updateSeguimiento(id, updateSeguimientoDto);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar un seguimiento' })
  @ApiParam({ name: 'id', description: 'ID del seguimiento', type: Number })
  @ApiResponse({ status: 200, description: 'Seguimiento eliminado' })
  @ApiResponse({ status: 404, description: 'Seguimiento no encontrado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.envioService.removeSeguimiento(id);
  }
}

@ApiTags('Estados de Envío')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('estados-envio')
export class EstadoEnvioController {
  constructor(private readonly envioService: EnvioService) {}

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Crear un nuevo estado de envío' })
  @ApiBody({ type: CreateEstadoEnvioDto })
  @ApiResponse({ status: 201, description: 'Estado de envío creado' })
  @ApiResponse({ status: 409, description: 'Ya existe un estado con este nombre' })
  create(@Body() createEstadoEnvioDto: CreateEstadoEnvioDto) {
    return this.envioService.createEstadoEnvio(createEstadoEnvioDto);
  }

  @Get()
  @Roles('admin', 'operador', 'empleado')
  @ApiOperation({ summary: 'Obtener todos los estados de envío' })
  @ApiResponse({ status: 200, description: 'Lista de estados' })
  findAll() {
    return this.envioService.findAllEstadoEnvio();
  }

  @Get(':id')
  @Roles('admin', 'operador', 'empleado')
  @ApiOperation({ summary: 'Obtener un estado de envío por ID' })
  @ApiParam({ name: 'id', description: 'ID del estado', type: Number })
  @ApiResponse({ status: 200, description: 'Estado encontrado' })
  @ApiResponse({ status: 404, description: 'Estado no encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.envioService.findOneEstadoEnvio(id);
  }

  @Patch(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Actualizar un estado de envío' })
  @ApiParam({ name: 'id', description: 'ID del estado', type: Number })
  @ApiBody({ type: UpdateEstadoEnvioDto })
  @ApiResponse({ status: 200, description: 'Estado actualizado' })
  @ApiResponse({ status: 404, description: 'Estado no encontrado' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEstadoEnvioDto: UpdateEstadoEnvioDto,
  ) {
    return this.envioService.updateEstadoEnvio(id, updateEstadoEnvioDto);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar un estado de envío' })
  @ApiParam({ name: 'id', description: 'ID del estado', type: Number })
  @ApiResponse({ status: 200, description: 'Estado eliminado' })
  @ApiResponse({ status: 404, description: 'Estado no encontrado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.envioService.removeEstadoEnvio(id);
  }
}