import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderService } from './order.service';

@ApiTags('Orders')
@Controller('api/orders') // Nếu main.ts có app.setGlobalPrefix('api') thì đường dẫn là /api/orders
@UseGuards(JwtAuthGuard) // Bảo vệ toàn bộ endpoint trong Controller này bằng JWT
@ApiBearerAuth()
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post() // POST /api/orders -> Tạo đơn hàng ở trạng thái PENDING
  async create(@Body() dto: CreateOrderDto, @Req() req: any) {
    return this.orderService.createOrder(dto, req.user.userId);
  }

  @Get() // GET /api/orders -> Lấy danh sách đơn hàng CỦA user đang đăng nhập
  async findMine(@Req() req: any) {
    return this.orderService.getOrdersForUser(req.user.userId);
  }

  @Get(':id') // GET /api/orders/:id -> Xem chi tiết đơn hàng
  async findOne(@Param('id') id: string, @Req() req: any) {
    return this.orderService.getOrderForUser(id, req.user.userId);
  }

  @Post(':id/pay') // POST /api/orders/:id/pay -> Giả lập thanh toán PENDING -> PAID
  async pay(@Param('id') id: string, @Req() req: any) {
    return this.orderService.payOrder(id, req.user.userId);
  }
}
