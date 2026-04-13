import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { PromosService } from './promos.service';
import { CreatePromoDto } from './dto/create-promo.dto';
import { ValidatePromoDto } from './dto/validate-promo.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('promos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PromosController {
  constructor(private promosService: PromosService) {}

  @Post()
  @Roles('admin')
  create(@Body() dto: CreatePromoDto) {
    return this.promosService.create(dto);
  }

  @Get()
  @Roles('admin')
  findAll() {
    return this.promosService.findAll();
  }

  @Post('validate')
  validate(@Body() dto: ValidatePromoDto) {
    return this.promosService.validate(dto.code, dto.orderAmount);
  }

  @Patch(':id/toggle')
  @Roles('admin')
  toggle(@Param('id') id: string) {
    return this.promosService.toggleActive(id);
  }

  @Delete(':id')
  @Roles('admin')
  delete(@Param('id') id: string) {
    return this.promosService.delete(id);
  }
}