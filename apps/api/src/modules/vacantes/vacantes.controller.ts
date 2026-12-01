import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Publico, Roles, UsuarioActual, UsuarioSesion } from '../../common/sesion';
import { BuscarVacantesDto, CambiarEstadoVacanteDto, CrearVacanteDto } from './dto/vacantes.dto';
import { VacantesService } from './vacantes.service';

@ApiTags('Vacantes')
@ApiBearerAuth()
@Controller()
export class VacantesController {
  constructor(private readonly servicio: VacantesService) {}

  @Publico()
  @Get('vacantes')
  buscar(@Query() filtros: BuscarVacantesDto, @UsuarioActual() usuario?: UsuarioSesion) {
    return this.servicio.buscar(filtros, usuario);
  }

  @Publico()
  @Get('vacantes/:id')
  detalle(@Param('id', ParseUUIDPipe) id: string) {
    return this.servicio.detalle(id);
  }

  @Roles('empresa')
  @Post('vacantes')
  crear(@UsuarioActual() usuario: UsuarioSesion, @Body() dto: CrearVacanteDto) {
    return this.servicio.crear(usuario, dto);
  }

  @Roles('empresa')
  @Patch('vacantes/:id/estado')
  cambiarEstado(@UsuarioActual() usuario: UsuarioSesion, @Param('id', ParseUUIDPipe) id: string, @Body() dto: CambiarEstadoVacanteDto) {
    return this.servicio.cambiarEstado(usuario, id, dto);
  }

  @Roles('empresa')
  @ApiQuery({ name: 'estado', required: false })
  @Get('empresas/me/vacantes')
  propias(@UsuarioActual() usuario: UsuarioSesion, @Query('estado') estado?: string) {
    return this.servicio.propias(usuario, estado);
  }
}
