// src/data/mockProducts.ts

const HEADPHONE_IMAGES = [
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
  'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500',
  'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500',
  'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500',
  'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500',
  'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=500',
  'https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?w=500',
  'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=500',
  'https://images.unsplash.com/photo-1590658006821-04f4008d5717?w=500',
  'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500',
];

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
}

export const MOCK_PRODUCTS: Product[] = Array.from({ length: 50 }).map((_, index) => ({
  id: `prod_${index}`,
  name: `Tai nghe Bluetooth Pro ${index}`,
  price: 1500000 + index * 10000,
  image: HEADPHONE_IMAGES[index % HEADPHONE_IMAGES.length],
}));
