import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class ProductService {
  // Kho dữ liệu tạm, sinh MỘT LẦN lúc Service khởi tạo để ID luôn cố định
  private readonly products = Array.from({ length: 20 }).map((_, i) => ({
    id: `backend_prod_${i}`,
    name: `Sản phẩm từ NestJS Server ${i}`,
    price: 1000000 + i * 10000,
    image: `https://picsum.photos/id/${200 + i}/400/400`,
  }));

  getAllProducts() {
    return this.products;
  }

  // Lấy chi tiết 1 sản phẩm theo ID
  getProductById(id: string) {
    const product = this.products.find((p) => p.id === id);
    if (!product) {
      // Báo lỗi 404 Not Found tiêu chuẩn nếu không tìm thấy ID
      throw new NotFoundException(`Không tìm thấy sản phẩm có id = ${id}`);
    }
    return product;
  }

  // Hàm hỗ trợ tra cứu nhanh cho Orders API sau này
  findRawById(id: string) {
    return this.products.find((p) => p.id === id) ?? null;
  }
}
