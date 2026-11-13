import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'; // ➕ MỚI
import { AppModule, ObserveInstrument } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  // Bật CORS để hỗ trợ test bằng Postman Web hoặc Web Admin sau này
  app.enableCors();

  // Trạm kiểm soát dữ liệu đầu vào (Global Validation Pipe)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Tự động loại bỏ các field không khai báo trong DTO
      forbidNonWhitelisted: true, // Báo lỗi 400 Bad Request nếu client gửi field lạ
      transform: true, // Tự động chuyển JSON payload sang instance của DTO
    }),
  );

  // ➕ MỚI: Cấu hình Swagger API Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('ShopAI API')
    .setDescription('Backend phục vụ App React Native ShopAI')
    .setVersion('1.0')
    .addBearerAuth() // Nút "Authorize" nhập Bearer Token trên giao diện Swagger
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  // '0.0.0.0' cho phép điện thoại thật trong cùng mạng Wi-Fi truy cập vào Server
  const port = process.env.PORT ?? 3000;
  await app.listen(port, '0.0.0.0');

  console.log(`🚀 NestJS Server đang chạy tại: http://localhost:${port}`);
  console.log(`📚 Tài liệu Swagger UI tại: http://localhost:${port}/api/docs`);
}
void bootstrap();
