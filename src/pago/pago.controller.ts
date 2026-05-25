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
import { PagoService } from './pago.service';
import { CreatePagoDto } from './dtos/create-pago.dto';
import { CreatePagoConFacturaDto } from './dtos/create-pago-con-factura.dto';
import { UpdatePagoDto } from './dtos/update-pago.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Pagos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('pagos')
export class PagoController {
  constructor(private readonly pagoService: PagoService) {}

  @Post('envio/:envioId')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Registrar pago para un envío' })
  @ApiParam({ name: 'envioId', description: 'ID del envío', type: Number })
  @ApiBody({ type: CreatePagoDto })
  @ApiResponse({ status: 201, description: 'Pago registrado' })
  @ApiResponse({ status: 404, description: 'Envío no encontrado' })
  createPago(
    @Param('envioId', ParseIntPipe) envioId: number,
    @Body() createPagoDto: CreatePagoDto,
  ) {
    return this.pagoService.createPago(envioId, createPagoDto);
  }

  @Post('envio/:envioId/con-factura')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Registrar pago con factura opcional en una transacción' })
  @ApiParam({ name: 'envioId', description: 'ID del envío', type: Number })
  @ApiBody({ type: CreatePagoConFacturaDto })
  @ApiResponse({ status: 201, description: 'Pago y factura creados exitosamente' })
  @ApiResponse({ status: 404, description: 'Envío no encontrado' })
  @ApiResponse({ status: 409, description: 'El monto debe ser mayor a 0 o ya existe factura' })
  createPagoConFactura(
    @Param('envioId', ParseIntPipe) envioId: number,
    @Body() dto: CreatePagoConFacturaDto,
  ) {
    return this.pagoService.createPagoConFactura(envioId, dto);
  }

  @Get()
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener todos los pagos' })
  @ApiQuery({ name: 'page', type: Number, required: false, example: 1 })
  @ApiQuery({ name: 'limit', type: Number, required: false, example: 10 })
  @ApiQuery({ name: 'sortBy', type: String, required: false, example: 'id' })
  @ApiQuery({ name: 'order', type: String, required: false, example: 'ASC' })
  @ApiQuery({ name: 'search', type: String, required: false })
  @ApiResponse({ status: 200, description: 'Lista de pagos' })
  findAllPagos(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
    @Query('order') order?: string,
    @Query('search') search?: string,
  ) {
    if (page || limit || search) {
      return this.pagoService.findAllPagos({ page: page || 1, limit: limit || 10, sortBy: sortBy || 'id', order: (order as 'ASC' | 'DESC') || 'ASC', search });
    }
    return this.pagoService.findAllPagos();
  }

  @Get(':id')
  @Roles('admin', 'operador')
  @ApiOperation({ summary: 'Obtener un pago por ID' })
  @ApiParam({ name: 'id', description: 'ID del pago', type: Number })
  @ApiResponse({ status: 200, description: 'Pago encontrado' })
  @ApiResponse({ status: 404, description: 'Pago no encontrado' })
  findOnePago(@Param('id', ParseIntPipe) id: number) {
    return this.pagoService.findOnePago(id);
  }

  @Patch(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Actualizar un pago' })
  @ApiParam({ name: 'id', description: 'ID del pago', type: Number })
  @ApiBody({ type: UpdatePagoDto })
  @ApiResponse({ status: 200, description: 'Pago actualizado' })
  @ApiResponse({ status: 404, description: 'Pago no encontrado' })
  updatePago(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePagoDto: UpdatePagoDto,
  ) {
    return this.pagoService.updatePago(id, updatePagoDto);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar un pago' })
  @ApiParam({ name: 'id', description: 'ID del pago', type: Number })
  @ApiResponse({ status: 200, description: 'Pago eliminado' })
  @ApiResponse({ status: 404, description: 'Pago no encontrado' })
  removePago(@Param('id', ParseIntPipe) id: number) {
    return this.pagoService.removePago(id);
  }
}