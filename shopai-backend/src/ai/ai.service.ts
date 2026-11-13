import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI, Content } from '@google/generative-ai';

export type ChatHistoryItem = { role: 'user' | 'model'; text: string };

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly genAI: GoogleGenerativeAI;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey) {
      this.logger.error(
        '⚠️ GEMINI_API_KEY chưa được khai báo trong file .env!',
      );
    }
    this.genAI = new GoogleGenerativeAI(apiKey || '');
  }

  async chat(
    message: string,
    history: ChatHistoryItem[] = [],
  ): Promise<string> {
    try {
      const model = this.genAI.getGenerativeModel({
        model: 'gemini-3.8-flash',
        systemInstruction:
          'Bạn là nhân viên bán hàng của ShopAI. Chỉ tư vấn về đồ công nghệ. Trả lời cực ngắn dưới 30 chữ. Không nói chuyện chính trị.',
      });

      // 1. Cắt 10 tin nhắn gần nhất
      let slicedHistory = history.slice(-10);

      // 2. Đảm bảo phần tử ĐẦU TIÊN trong history bắt buộc phải là 'user'
      while (slicedHistory.length > 0 && slicedHistory[0].role !== 'user') {
        slicedHistory.shift();
      }

      // 3. Chuyển sang định dạng Gemini Content[]
      const geminiHistory: Content[] = slicedHistory.map((h) => ({
        role: h.role,
        parts: [{ text: h.text }],
      }));

      const chat = model.startChat({ history: geminiHistory });
      const result = await chat.sendMessage(message);
      const response = await result.response;
      return response.text();
    } catch (error: any) {
      this.logger.error('❌ Lỗi Gemini API:', error?.message || error);
      throw new InternalServerErrorException(
        `Lỗi xử lý AI Chat: ${error?.message || 'Không thể tạo câu trả lời'}`,
      );
    }
  }
}
