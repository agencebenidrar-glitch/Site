import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Promo } from './promo.entity';
import { PromosService } from './promos.service';
import { PromosController } from './promos.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Promo])],
  providers: [PromosService],
  controllers: [PromosController],
  exports: [PromosService],
})
export class PromosModule {}