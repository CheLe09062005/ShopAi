import axiosClient from '@api/axiosClient';

/**
 * Cấu trúc một lượt hội thoại (Tương thích hoàn toàn với format Chapter 8)
 */
export type ChatTurn = {
  role: 'user' | 'model';
  parts?: { text: string }[];
  text?: string;
};

/**
 * Gửi câu hỏi kèm lịch sử hội thoại sang NestJS Server (/api/ai/chat)
 * Server sẽ chịu trách nhiệm cầm Gemini Key và xử lý ngữ cảnh với Google AI SDK.
 */
export const askShopAI = async (question: string, history: ChatTurn[] = []): Promise<string> => {
  // Chuyển đổi linh hoạt format ChatTurn từ Client sang format { role, text } mà NestJS API yêu cầu
  const formattedHistory = history.map(h => ({
    role: h.role,
    text: h.parts?.[0]?.text ?? h.text ?? '',
  }));

  const { data } = await axiosClient.post<{ reply: string }>('/api/ai/chat', {
    message: question,
    history: formattedHistory,
  });

  return data.reply;
};

/**
 * Chuyển thông báo lỗi kỹ thuật/mạng thành câu chữ thân thiện với người dùng
 */
export const toFriendlyError = (error: unknown): string => {
  console.error('[AI Chat Service Error]:', error);
  const msg = error instanceof Error ? error.message : String(error);

  if (msg.includes('429')) {
    return 'Trợ lý đang bận (quá nhiều yêu cầu). Bạn đợi vài giây rồi thử lại nhé.';
  }
  if (msg.includes('401') || msg.includes('403')) {
    return 'Lỗi phiên đăng nhập hoặc không có quyền truy cập. Bạn vui lòng thử đăng nhập lại nhé.';
  }
  if (msg.includes('404')) {
    return 'Không tìm thấy API AI Chat trên Server NestJS. Vui lòng kiểm tra lại cấu hình Backend.';
  }
  if (msg.includes('500') || msg.includes('503')) {
    return 'Máy chủ AI đang gặp sự cố tạm thời hoặc quá tải. Bạn đợi một lát rồi thử lại nhé.';
  }
  if (
    msg.includes('Network request failed') ||
    msg.includes('Failed to fetch') ||
    msg.includes('ENOTFOUND') ||
    msg.includes('ECONNREFUSED') ||
    msg.includes('Network Error')
  ) {
    return 'Không thể kết nối tới Server NestJS. Bạn kiểm tra lại kết nối Wi-Fi/4G hoặc đảm bảo Backend đang chạy nhé.';
  }
  if (msg.includes('bộ lọc an toàn')) {
    return msg;
  }

  return 'Trợ lý gặp sự cố tạm thời. Bạn thử lại giúp mình nhé.';
};
