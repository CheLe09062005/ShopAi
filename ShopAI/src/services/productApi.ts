// src/services/productApi.ts
import { MOCK_PRODUCTS, Product } from '@data/mockProducts';

export interface FetchProductsResponse {
  data: Product[];
  nextPage: number | undefined;
  totalPages: number;
}

export async function fetchProducts({
  pageParam = 1,
}: {
  pageParam?: number;
}): Promise<FetchProductsResponse> {
  // 1. Giả lập delay mạng (đã fix lỗi TS2345)
  await new Promise<void>(resolve => {
    setTimeout(() => resolve(), 800);
  });

  // 2. Giả lập 10% tỷ lệ lỗi mạng ngẫu nhiên
  if (Math.random() < 0.1) {
    throw new Error('Lỗi kết nối mạng, vui lòng thử lại!');
  }

  const pageSize = 10;
  const totalItems = MOCK_PRODUCTS.length; // 50 tai nghe TGDD từ mockProducts.ts
  const totalPages = Math.ceil(totalItems / pageSize);

  const startIndex = (pageParam - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  const pageData = MOCK_PRODUCTS.slice(startIndex, endIndex);

  return {
    data: pageData,
    nextPage: pageParam < totalPages ? pageParam + 1 : undefined,
    totalPages,
  };
}
