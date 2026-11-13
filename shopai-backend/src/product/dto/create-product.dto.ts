import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUrl,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'backend_prod_100', description: 'Mã ID sản phẩm' })
  @IsString()
  @IsNotEmpty({ message: 'ID sản phẩm không được để trống' })
  id: string;

  @ApiProperty({ example: 'Áo sơ mi Oxford', description: 'Tên sản phẩm' })
  @IsString()
  @IsNotEmpty({ message: 'Tên sản phẩm không được để trống' })
  name: string;

  @ApiProperty({ example: 450000, description: 'Giá bán (VND)' })
  @IsNumber()
  @Min(0, { message: 'Giá sản phẩm không được nhỏ hơn 0' })
  price: number;

  @ApiProperty({
    example: 'https://picsum.photos/400/400',
    description: 'Đường dẫn hình ảnh',
  })
  @IsString()
  @IsNotEmpty({ message: 'Đường dẫn ảnh không được để trống' })
  image: string;
}
