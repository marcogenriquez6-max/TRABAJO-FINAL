import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiBody, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { EntregaService } from './entrega.service';
import { CreateEntregaDto } from './dtos/create-entrega.dto';
import { UpdateEntregaDto } from './dtos/update-entrega.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Entregas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('entregas')
export class EntregaController {
  constructor(private readonly entregaService: EntregaService) {}

  @Post()
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Crear una nueva entrega' })
  @ApiBody({ type: CreateEntregaDto })
  @ApiResponse({ status: 201, description: 'Entrega creada' })
  @ApiResponse({ status: 404, description: 'Envío no encontrado' })
  @ApiResponse({ status: 409, description: 'Ya existe una entrega para este envío' })
  create(@Body() dto: CreateEntregaDto) {
    return this.entregaService.create(dto);
  }

  @Get()
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener todas las entregas' })
  @ApiQuery({ name: 'page', type: Number, required: false, example: 1 })
  @ApiQuery({ name: 'limit', type: Number, required: false, example: 10 })
  @ApiQuery({ name: 'sortBy', type: String, required: false, example: 'id' })
  @ApiQuery({ name: 'order', type: String, required: false, example: 'ASC' })
  @ApiQuery({ name: 'search', type: String, required: false })
  @ApiResponse({ status: 200, description: 'Lista de entregas' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
    @Query('order') order?: string,
    @Query('search') search?: string,
  ) {
    if (page || limit || search) {
      return this.entregaService.findAll({ page: page || 1, limit: limit || 10, sortBy: sortBy || 'id', order: (order as 'ASC' | 'DESC') || 'ASC', search });
    }
    return this.entregaService.findAll();
  }

  @Get(':id')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener una entrega por ID' })
  @ApiParam({ name: 'id', description: 'ID de la entrega', type: Number })
  @ApiResponse({ status: 200, description: 'Entrega encontrada' })
  @ApiResponse({ status: 404, description: 'Entrega no encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.entregaService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Actualizar una entrega' })
  @ApiParam({ name: 'id', description: 'ID de la entrega', type: Number })
  @ApiBody({ type: UpdateEntregaDto })
  @ApiResponse({ status: 200, description: 'Entrega actualizada' })
  @ApiResponse({ status: 404, description: 'Entrega no encontrada' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEntregaDto) {
    return this.entregaService.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar una entrega' })
  @ApiParam({ name: 'id', description: 'ID de la entrega', type: Number })
  @ApiResponse({ status: 200, description: 'Entrega eliminada' })
  @ApiResponse({ status: 404, description: 'Entrega no encontrada' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.entregaService.remove(id);
  }
}
