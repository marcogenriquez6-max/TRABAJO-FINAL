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
import { SucursalService } from './sucursal.service';
import { CreateSucursalDto } from './dtos/create-sucursal.dto';
import { UpdateSucursalDto } from './dtos/update-sucursal.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Sucursales')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sucursales')
export class SucursalController {
  constructor(private readonly sucursalService: SucursalService) {}

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Crear una nueva sucursal' })
  @ApiBody({ type: CreateSucursalDto })
  @ApiResponse({ status: 201, description: 'Sucursal creada exitosamente' })
  @ApiResponse({ status: 409, description: 'Ya existe una sucursal con este nombre' })
  create(@Body() createSucursalDto: CreateSucursalDto) {
    return this.sucursalService.create(createSucursalDto);
  }

  @Get()
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener todas las sucursales' })
  @ApiQuery({ name: 'page', type: Number, required: false, example: 1 })
  @ApiQuery({ name: 'limit', type: Number, required: false, example: 10 })
  @ApiQuery({ name: 'sortBy', type: String, required: false, example: 'id' })
  @ApiQuery({ name: 'order', type: String, required: false, example: 'ASC' })
  @ApiQuery({ name: 'search', type: String, required: false })
  @ApiResponse({ status: 200, description: 'Lista de sucursales' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
    @Query('order') order?: string,
    @Query('search') search?: string,
  ) {
    if (page || limit || search) {
      return this.sucursalService.findAll({ page: page || 1, limit: limit || 10, sortBy: sortBy || 'id', order: (order as 'ASC' | 'DESC') || 'ASC', search });
    }
    return this.sucursalService.findAll();
  }

  @Get(':id')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener una sucursal por ID' })
  @ApiParam({ name: 'id', description: 'ID de la sucursal', type: Number })
  @ApiResponse({ status: 200, description: 'Sucursal encontrada' })
  @ApiResponse({ status: 404, description: 'Sucursal no encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.sucursalService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Actualizar una sucursal' })
  @ApiParam({ name: 'id', description: 'ID de la sucursal', type: Number })
  @ApiBody({ type: UpdateSucursalDto })
  @ApiResponse({ status: 200, description: 'Sucursal actualizada' })
  @ApiResponse({ status: 404, description: 'Sucursal no encontrada' })
  @ApiResponse({ status: 409, description: 'Ya existe una sucursal con este nombre' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSucursalDto: UpdateSucursalDto,
  ) {
    return this.sucursalService.update(id, updateSucursalDto);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar una sucursal' })
  @ApiParam({ name: 'id', description: 'ID de la sucursal', type: Number })
  @ApiResponse({ status: 200, description: 'Sucursal eliminada' })
  @ApiResponse({ status: 404, description: 'Sucursal no encontrada' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.sucursalService.remove(id);
  }

  @Get(':id/empleados')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener empleados de una sucursal' })
  @ApiParam({ name: 'id', description: 'ID de la sucursal', type: Number })
  @ApiResponse({ status: 200, description: 'Lista de empleados' })
  @ApiResponse({ status: 404, description: 'Sucursal no encontrada' })
  getEmpleados(@Param('id', ParseIntPipe) id: number) {
    return this.sucursalService.getEmpleados(id);
  }
}