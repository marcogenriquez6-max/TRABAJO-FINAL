import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ReportesService } from './reportes.service';

@ApiTags('Reportes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Get('resumen')
  @ApiOperation({ summary: 'Obtener resumen general del sistema' })
  @ApiResponse({ status: 200, description: 'Resumen general del sistema' })
  getResumen() {
    return this.reportesService.getResumen();
  }

  @Get('ingresos')
  @ApiOperation({ summary: 'Reporte de ingresos agrupados por método de pago' })
  @ApiResponse({ status: 200, description: 'Reporte de ingresos' })
  getIngresos() {
    return this.reportesService.getIngresos();
  }

  @Get('envios')
  @ApiOperation({ summary: 'Reporte de envíos agrupados por estado' })
  @ApiResponse({ status: 200, description: 'Reporte de envíos por estado' })
  getEnvios() {
    return this.reportesService.getEnvios();
  }

  @Get('clientes')
  @ApiOperation({ summary: 'Top clientes con más encomiendas' })
  @ApiResponse({ status: 200, description: 'Top 10 clientes' })
  getTopClientes() {
    return this.reportesService.getTopClientes();
  }
}
