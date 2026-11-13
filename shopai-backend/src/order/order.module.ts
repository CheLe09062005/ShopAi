import { Module } from '@nestjs/common';
import { ProductModule } from '../product/product.module';
import { OrderController } from './order.controller';
import { PrismaOrderRepository } from './order.repository'; // Hoặc đường dẫn repository của bạn
import { OrderService } from './order.service';

@Module({
  imports: [ProductModule],
  controllers: [OrderController],
  providers: [
    OrderService,
    {
      provide: 'IOrderRepository',
      useClass: PrismaOrderRepository, // Đổi sang InMemoryOrderRepository nếu không muốn ghi DB
    },
  ],
  exports: [OrderService],
})
export class OrderModule {}
