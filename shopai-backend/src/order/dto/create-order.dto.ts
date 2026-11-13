import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class OrderItemDto {
  @ApiProperty({
    example: 'backend_prod_0',
    description: 'Mã ID của sản phẩm trong hệ thống',
  })
  @IsString()
  productId: string;

  @ApiProperty({
    example: 2,
    minimum: 1,
    description: 'Số lượng mặt hàng đặt mua',
  })
  @IsNumber()
  @Min(1, { message: 'Số lượng tối thiểu là 1' })
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({
    type: [OrderItemDto],
    description: 'Danh sách mặt hàng trong giỏ',
  })
  @IsArray()
  @ArrayNotEmpty({ message: 'Giỏ hàng đang trống, không thể đặt hàng' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiProperty({
    example: 2000000,
    description: 'Tổng tiền Client tính gửi lên để Server đối chiếu',
  })
  @IsNumber()
  shippingFee?: number;
  @Min(0)
  total: number;

  @ApiProperty({
    example: 'qr_code',
    enum: ['cod', 'qr_code'],
    description: 'Phương thức thanh toán (mặc định là cod)',
    required: false,
  })
  @IsOptional()
  @IsString()
  paymentMethod?: string;
}
