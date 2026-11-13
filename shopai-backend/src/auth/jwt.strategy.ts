import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      // Đọc đúng định dạng Header "Authorization: Bearer <token>"
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false, // Token hết hạn phải bị từ chối
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'), // ➕ Dùng getOrThrow để đảm bảo trả về string (không bị undefined)
    });
  }

  // Passport TỰ ĐỘNG gọi hàm này SAU KHI xác minh chữ ký hợp lệ và Token chưa hết hạn
  async validate(payload: { sub: string; email: string }) {
    return { userId: payload.sub, email: payload.email };
  }
}
