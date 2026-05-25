import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DashboardService } from './dashboard.service';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener KPIs del dashboard' })
  @ApiResponse({ status: 200, description: 'KPIs del dashboard' })
  getDashboard() {
    return this.dashboardService.getDashboard();
  }

  @Get('actividad-reciente')
  @ApiOperation({ summary: 'Obtener actividad reciente (seguimientos)' })
  @ApiResponse({ status: 200, description: 'Actividad reciente' })
  getActividadReciente() {
    return this.dashboardService.getActividadReciente();
  }

  @Get('ingresos-por-metodo')
  @ApiOperation({ summary: 'Obtener ingresos agrupados por método de pago' })
  @ApiResponse({ status: 200, description: 'Ingresos por método de pago' })
  getIngresosPorMetodo() {
    return this.dashboardService.getIngresosPorMetodo();
  }

  @Get('envios-por-estado')
  @ApiOperation({ summary: 'Obtener cantidad de envíos por estado' })
  @ApiResponse({ status: 200, description: 'Envíos por estado' })
  getEnviosPorEstado() {
    return this.dashboardService.getEnviosPorEstado();
  }

  @Get('top-clientes')
  @ApiOperation({ summary: 'Obtener clientes con más encomiendas' })
  @ApiResponse({ status: 200, description: 'Top 5 clientes' })
  getTopClientes() {
    return this.dashboardService.getTopClientes();
  }
}
