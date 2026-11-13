// src/screens/AIChatScreen.tsx
import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ShopButton from '@components/ShopButton';
import { COLORS, SIZES } from '@constants/theme';
import { AI_GREETING, AI_SUGGESTIONS } from '@constants/aiPrompt';
import { askShopAI, toFriendlyError, type ChatTurn } from '@services/geminiService';

type Message = {
  id: string;
  text: string;
  isBot: boolean;
  status?: 'sent' | 'error';
};

export default function AIChatScreen() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 'greeting', text: AI_GREETING, isBot: true, status: 'sent' },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const listRef = useRef<FlatList<Message>>(null);
  const lastQuestionRef = useRef<string>('');

  const scrollToEnd = () => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  /** Dựng lịch sử hội thoại theo đúng định dạng Gemini yêu cầu. */
  const buildHistory = useCallback((list: Message[]): ChatTurn[] => {
    return list
      .filter(m => m.id !== 'greeting' && m.status !== 'error')
      .map(m => ({
        role: m.isBot ? ('model' as const) : ('user' as const),
        parts: [{ text: m.text }],
      }));
  }, []);

  /** Lõi gửi tin — dùng chung cho cả nút Gửi lẫn nút Thử lại. */
  const send = useCallback(
    async (question: string, historySource: Message[]) => {
      lastQuestionRef.current = question;
      setIsTyping(true);
      scrollToEnd();

      try {
        const reply = await askShopAI(question, buildHistory(historySource));
        setMessages(prev => [
          ...prev,
          { id: `bot-${Date.now()}`, text: reply, isBot: true, status: 'sent' },
        ]);
      } catch (error) {
        setMessages(prev => [
          ...prev,
          { id: `err-${Date.now()}`, text: toFriendlyError(error), isBot: true, status: 'error' },
        ]);
      } finally {
        setIsTyping(false);
        scrollToEnd();
      }
    },
    [buildHistory],
  );

  /** Gửi tin nhắn mới */
  const handleSend = useCallback(
    (overrideText?: string) => {
      const text = (overrideText ?? inputText).trim();
      if (!text || isTyping) return;

      const userMsg: Message = { id: `user-${Date.now()}`, text, isBot: false, status: 'sent' };

      // 🔑 FIX: historySource CHỈ LẤY danh sách tin nhắn cũ trước khi thêm userMsg mới
      const historyForAI = messages;

      // Cập nhật UI hiển thị thêm tin nhắn mới của người dùng
      setMessages([...messages, userMsg]);
      setInputText('');

      // Gửi câu hỏi kèm history chưa có userMsg
      send(text, historyForAI);
    },
    [inputText, isTyping, messages, send],
  );

  /** Nút Thử lại: xoá bong bóng lỗi cuối cùng rồi gửi lại đúng câu hỏi cũ. */
  const handleRetry = useCallback(() => {
    if (isTyping || !lastQuestionRef.current) return;

    // Lọc bỏ các tin nhắn bị lỗi
    const cleaned = messages.filter(m => m.status !== 'error');

    // 🔑 FIX: History gửi sang AI phải loại bỏ câu hỏi vừa bị lỗi trước đó
    const historyForAI = cleaned.filter(m => m.text !== lastQuestionRef.current);

    setMessages(cleaned);
    send(lastQuestionRef.current, historyForAI);
  }, [isTyping, messages, send]);

  const renderItem = ({ item }: { item: Message }) => (
    <View>
      <View
        style={[
          styles.bubble,
          item.isBot ? styles.botBubble : styles.userBubble,
          item.status === 'error' && styles.errorBubble,
        ]}
      >
        <Text selectable style={item.isBot ? styles.botText : styles.userText}>
          {item.text}
        </Text>
      </View>

      {item.status === 'error' && (
        <Pressable onPress={handleRetry} style={styles.retryBtn}>
          <Text style={styles.retryText}>🔄 Thử lại</Text>
        </Pressable>
      )}
    </View>
  );

  /** Trạng thái rỗng: gợi ý sẵn câu hỏi để user biết hỏi gì. */
  const renderSuggestions = () => (
    <View style={styles.suggestBox}>
      <Text style={styles.suggestTitle}>Gợi ý cho bạn:</Text>
      <View style={styles.chipRow}>
        {AI_SUGGESTIONS.map(s => (
          <Pressable key={s} style={styles.chip} onPress={() => handleSend(s)} disabled={isTyping}>
            <Text style={styles.chipText}>{s}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  /** Hàm render Footer cho FlatList - Trả về undefined thay vì null khi không có phần tử */
  const renderFooter = () => {
    const showSuggestions = messages.length <= 1;
    if (!showSuggestions && !isTyping) return undefined;

    return (
      <View>
        {showSuggestions && renderSuggestions()}
        {isTyping && (
          <View style={[styles.bubble, styles.botBubble, styles.typingBubble]}>
            <ActivityIndicator size="small" color="#666" />
            <Text style={styles.typingText}> Trợ lý đang soạn tin...</Text>
          </View>
        )}
      </View>
    );
  };

  const canSend = inputText.trim().length > 0 && !isTyping;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Nhân viên AI (Gemini)</Text>
          <Text style={styles.headerSub}>{isTyping ? 'Đang soạn tin...' : 'Đang hoạt động'}</Text>
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContentContainer}
          onContentSizeChange={scrollToEnd}
          keyboardShouldPersistTaps="handled"
          ListFooterComponent={renderFooter()}
        />

        <View style={styles.inputArea}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Nhập câu hỏi tư vấn..."
            maxLength={500}
            editable={!isTyping}
            multiline
            onSubmitEditing={() => handleSend()}
          />
          <ShopButton
            title="Gửi"
            onPress={() => handleSend()}
            isLoading={isTyping}
            disabled={!canSend}
            style={canSend ? styles.sendBtn : styles.sendBtnDisabled}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: 15, backgroundColor: COLORS.surface, alignItems: 'center' },
  headerTitle: { fontSize: SIZES.h2, fontWeight: 'bold' },
  headerSub: { fontSize: 12, color: '#777', marginTop: 2 },

  listContentContainer: { padding: SIZES.padding, flexGrow: 1 },

  bubble: { padding: 15, borderRadius: 20, marginBottom: 10, maxWidth: '80%' },
  botBubble: { backgroundColor: '#E0E0E0', alignSelf: 'flex-start', borderBottomLeftRadius: 0 },
  userBubble: {
    backgroundColor: COLORS.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 0,
  },
  errorBubble: { backgroundColor: '#FFE0E0', borderWidth: 1, borderColor: COLORS.error },
  botText: { color: '#000000' },
  userText: { color: '#FFFFFF' },

  typingBubble: { flexDirection: 'row', alignItems: 'center' },
  typingText: { color: '#666', fontSize: 13 },

  retryBtn: { alignSelf: 'flex-start', marginBottom: 12, paddingHorizontal: 4 },
  retryText: { color: COLORS.primary, fontWeight: 'bold', fontSize: 13 },

  suggestBox: { marginTop: 8, marginBottom: 16 },
  suggestTitle: { fontSize: 13, color: '#777', marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: { color: COLORS.primary, fontSize: 13 },

  inputArea: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: COLORS.surface,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: '#F0F0F0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingTop: 10,
    marginRight: 10,
  },
  sendBtn: {
    width: 80,
    height: 40,
  },
  sendBtnDisabled: {
    width: 80,
    height: 40,
    opacity: 0.5,
  },
});
