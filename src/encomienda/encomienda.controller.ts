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
import { EncomiendaService } from './encomienda.service';
import { CreateEncomiendaDto } from './dtos/create-encomienda.dto';
import { CreateEncomiendaCompletaDto } from './dtos/create-encomienda-completa.dto';
import { UpdateEncomiendaDto } from './dtos/update-encomienda.dto';
import { CreateDetallesEncomiendaDto } from './dtos/create-detalles-array.dto';
import { CreateSeguroDto } from './dtos/create-seguro.dto';
import { CreateTipoPaqueteDto } from './dtos/create-tipo-paquete.dto';
import { UpdateTipoPaqueteDto } from './dtos/update-tipo-paquete.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Encomiendas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('encomiendas')
export class EncomiendaController {
  constructor(private readonly encomiendaService: EncomiendaService) {}

  @Post()
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Crear una nueva encomienda' })
  @ApiBody({ type: CreateEncomiendaDto })
  @ApiResponse({ status: 201, description: 'Encomienda creada exitosamente' })
  @ApiResponse({ status: 404, description: 'Remite, destinatario o tipo de paquete no encontrado' })
  @ApiResponse({ status: 409, description: 'Ya existe una encomienda con este código' })
  create(@Body() createEncomiendaDto: CreateEncomiendaDto) {
    return this.encomiendaService.create(createEncomiendaDto);
  }

  @Post('completa')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Crear encomienda completa con detalles y seguro en una transacción' })
  @ApiBody({ type: CreateEncomiendaCompletaDto })
  @ApiResponse({ status: 201, description: 'Encomienda creada exitosamente con detalles y seguro' })
  @ApiResponse({ status: 404, description: 'Remitente, destinatario o tipo de paquete no encontrado' })
  @ApiResponse({ status: 409, description: 'Ya existe una encomienda con este código' })
  createCompleta(@Body() dto: CreateEncomiendaCompletaDto) {
    return this.encomiendaService.createCompleta(dto);
  }

  @Get()
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener todas las encomiendas' })
  @ApiQuery({ name: 'page', type: Number, required: false, example: 1 })
  @ApiQuery({ name: 'limit', type: Number, required: false, example: 10 })
  @ApiQuery({ name: 'sortBy', type: String, required: false, example: 'id' })
  @ApiQuery({ name: 'order', type: String, required: false, example: 'ASC' })
  @ApiQuery({ name: 'search', type: String, required: false })
  @ApiResponse({ status: 200, description: 'Lista de encomiendas' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
    @Query('order') order?: string,
    @Query('search') search?: string,
  ) {
    if (page || limit || search) {
      return this.encomiendaService.findAll({ page: page || 1, limit: limit || 10, sortBy: sortBy || 'id', order: (order as 'ASC' | 'DESC') || 'ASC', search });
    }
    return this.encomiendaService.findAll();
  }

  @Get(':id')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener una encomienda por ID' })
  @ApiParam({ name: 'id', description: 'ID de la encomienda', type: Number })
  @ApiResponse({ status: 200, description: 'Encomienda encontrada' })
  @ApiResponse({ status: 404, description: 'Encomienda no encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.encomiendaService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Actualizar una encomienda' })
  @ApiParam({ name: 'id', description: 'ID de la encomienda', type: Number })
  @ApiBody({ type: UpdateEncomiendaDto })
  @ApiResponse({ status: 200, description: 'Encomienda actualizada' })
  @ApiResponse({ status: 404, description: 'Encomienda no encontrada' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEncomiendaDto: UpdateEncomiendaDto,
  ) {
    return this.encomiendaService.update(id, updateEncomiendaDto);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar una encomienda' })
  @ApiParam({ name: 'id', description: 'ID de la encomienda', type: Number })
  @ApiResponse({ status: 200, description: 'Encomienda eliminada' })
  @ApiResponse({ status: 404, description: 'Encomienda no encontrada' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.encomiendaService.remove(id);
  }

  @Post(':id/detalles')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Agregar detalles a una encomienda' })
  @ApiParam({ name: 'id', description: 'ID de la encomienda', type: Number })
  @ApiBody({ type: CreateDetallesEncomiendaDto })
  @ApiResponse({ status: 201, description: 'Detalles agregados' })
  @ApiResponse({ status: 404, description: 'Encomienda o tipo de paquete no encontrado' })
  addDetalles(
    @Param('id', ParseIntPipe) id: number,
    @Body() createDetallesDto: CreateDetallesEncomiendaDto,
  ) {
    return this.encomiendaService.addDetalles(id, createDetallesDto);
  }

  @Get(':id/detalles')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener detalles de una encomienda' })
  @ApiParam({ name: 'id', description: 'ID de la encomienda', type: Number })
  @ApiResponse({ status: 200, description: 'Lista de detalles' })
  @ApiResponse({ status: 404, description: 'Encomienda no encontrada' })
  getDetalles(@Param('id', ParseIntPipe) id: number) {
    return this.encomiendaService.getDetalles(id);
  }

  @Post(':id/seguro')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Registrar seguro para una encomienda' })
  @ApiParam({ name: 'id', description: 'ID de la encomienda', type: Number })
  @ApiBody({ type: CreateSeguroDto })
  @ApiResponse({ status: 201, description: 'Seguro registrado' })
  @ApiResponse({ status: 400, description: 'Ya existe un seguro para esta encomienda' })
  @ApiResponse({ status: 404, description: 'Encomienda no encontrada' })
  addSeguro(
    @Param('id', ParseIntPipe) id: number,
    @Body() createSeguroDto: CreateSeguroDto,
  ) {
    return this.encomiendaService.addSeguro(id, createSeguroDto);
  }
}

@ApiTags('Tipos de Paquete')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tipo-paquete')
export class TipoPaqueteController {
  constructor(private readonly encomiendaService: EncomiendaService) {}

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Crear un tipo de paquete' })
  @ApiBody({ type: CreateTipoPaqueteDto })
  @ApiResponse({ status: 201, description: 'Tipo de paquete creado' })
  @ApiResponse({ status: 409, description: 'Ya existe un tipo de paquete con este nombre' })
  create(@Body() createTipoPaqueteDto: CreateTipoPaqueteDto) {
    return this.encomiendaService.createTipoPaquete(createTipoPaqueteDto);
  }

  @Get()
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener todos los tipos de paquete' })
  @ApiResponse({ status: 200, description: 'Lista de tipos de paquete' })
  findAll() {
    return this.encomiendaService.findAllTipoPaquete();
  }

  @Get(':id')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener un tipo de paquete por ID' })
  @ApiParam({ name: 'id', description: 'ID del tipo de paquete', type: Number })
  @ApiResponse({ status: 200, description: 'Tipo de paquete encontrado' })
  @ApiResponse({ status: 404, description: 'Tipo de paquete no encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.encomiendaService.findOneTipoPaquete(id);
  }

  @Patch(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Actualizar un tipo de paquete' })
  @ApiParam({ name: 'id', description: 'ID del tipo de paquete', type: Number })
  @ApiBody({ type: UpdateTipoPaqueteDto })
  @ApiResponse({ status: 200, description: 'Tipo de paquete actualizado' })
  @ApiResponse({ status: 404, description: 'Tipo de paquete no encontrado' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTipoPaqueteDto: UpdateTipoPaqueteDto,
  ) {
    return this.encomiendaService.updateTipoPaquete(id, updateTipoPaqueteDto);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar un tipo de paquete' })
  @ApiParam({ name: 'id', description: 'ID del tipo de paquete', type: Number })
  @ApiResponse({ status: 200, description: 'Tipo de paquete eliminado' })
  @ApiResponse({ status: 404, description: 'Tipo de paquete no encontrado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.encomiendaService.removeTipoPaquete(id);
  }
}