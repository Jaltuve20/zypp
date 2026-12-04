import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AvatarBadge } from '../components';
import { useZypp } from '../context/ZyppContext';
import { RootStackParamList } from '../navigation/types';
import { QUICK_REPLIES } from '../services/chatService';
import {
  colors,
  fontFamilies,
  fontSizes,
  radii,
  sizes,
  spacing,
} from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatPedido'>;

export function ChatPedidoScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { user, chatMessagesByOrder, sendChatMessage } = useZypp();
  const [draft, setDraft] = useState('');
  const listRef = useRef<FlatList>(null);
  const { orderId, counterpartName, counterpartInitials } = route.params;
  const messages = chatMessagesByOrder[orderId] ?? [];

  useEffect(() => {
    if (messages.length > 0) {
      listRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages.length]);

  const send = (text: string) => {
    if (!text.trim()) return;
    sendChatMessage(orderId, text);
    setDraft('');
  };

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <View style={styles.appFrame}>
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
            <Ionicons name="chevron-back" size={24} color={colors.navy} />
          </Pressable>
          <AvatarBadge
            initials={counterpartInitials}
            backgroundColor={colors.success}
            size={42}
            status="online"
          />
          <View style={styles.headerInfo}>
            <Text style={styles.headerName}>{counterpartName}</Text>
            <Text style={styles.headerStatus}>
              {user.role === 'Cliente' ? 'Tu repartidor' : 'Tu cliente'} · En línea
            </Text>
          </View>
          <Pressable
            style={styles.headerAction}
            accessibilityRole="button"
            accessibilityLabel="Opciones"
          >
            <Ionicons name="ellipsis-horizontal" size={20} color={colors.navy} />
          </Pressable>
        </View>

        <KeyboardAvoidingView
          style={styles.chatArea}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={0}
        >
          {messages.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons name="chatbubbles-outline" size={34} color={colors.navy} />
              </View>
              <Text style={styles.emptyTitle}>Chat del pedido</Text>
              <Text style={styles.emptyText}>
                Coordina el recojo y la entrega sin salir de ZYPP.
              </Text>
            </View>
          ) : (
            <FlatList
              ref={listRef}
              style={styles.messagesListContainer}
              data={messages}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.messagesList}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isMine = item.senderRole === user.role;
                return (
                  <View
                    style={[
                      styles.messageRow,
                      isMine ? styles.messageRowMine : styles.messageRowTheirs,
                    ]}
                  >
                    <View
                      style={[
                        styles.messageBubble,
                        isMine ? styles.messageBubbleMine : styles.messageBubbleTheirs,
                      ]}
                    >
                      <Text
                        style={[
                          styles.messageText,
                          isMine ? styles.messageTextMine : styles.messageTextTheirs,
                        ]}
                      >
                        {item.text}
                      </Text>
                      <Text
                        style={[
                          styles.messageTime,
                          isMine ? styles.messageTimeMine : styles.messageTimeTheirs,
                        ]}
                      >
                        {item.timeLabel}
                      </Text>
                    </View>
                  </View>
                );
              }}
            />
          )}

          <View style={styles.quickReplies}>
            {QUICK_REPLIES.map((reply) => (
              <Pressable
                key={reply}
                onPress={() => send(reply)}
                style={styles.quickReply}
                accessibilityRole="button"
              >
                <Text style={styles.quickReplyText}>{reply}</Text>
              </Pressable>
            ))}
          </View>

          <View
            style={[
              styles.composer,
              { paddingBottom: Math.max(insets.bottom, spacing.md) },
            ]}
          >
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Escribe un mensaje..."
              placeholderTextColor={colors.textSecondary}
              style={styles.input}
              multiline
              maxLength={500}
              accessibilityLabel="Mensaje"
            />
            <Pressable
              onPress={() => send(draft)}
              disabled={!draft.trim()}
              style={[
                styles.sendButton,
                !draft.trim() && styles.sendButtonDisabled,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Enviar mensaje"
            >
              <Ionicons
                name="send"
                size={20}
                color={draft.trim() ? colors.navy : colors.textSecondary}
              />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerViewport: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  appFrame: {
    flex: 1,
    width: '100%',
    maxWidth: sizes.maxAppWidth,
    backgroundColor: colors.background,
  },
  header: {
    height: 72,
    minHeight: 72,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    color: colors.textPrimary,
  },
  headerStatus: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.success,
  },
  headerAction: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatArea: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: radii.pill,
    backgroundColor: colors.yellowGlow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.lg,
    color: colors.textPrimary,
  },
  emptyText: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
  messagesList: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  messagesListContainer: {
    flex: 1,
  },
  messageRow: {
    width: '100%',
  },
  messageRowMine: {
    alignItems: 'flex-end',
  },
  messageRowTheirs: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '78%',
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: 6,
  },
  messageBubbleMine: {
    backgroundColor: colors.navy,
    borderBottomRightRadius: 4,
  },
  messageBubbleTheirs: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: 20,
  },
  messageTextMine: {
    color: colors.white,
  },
  messageTextTheirs: {
    color: colors.textPrimary,
  },
  messageTime: {
    marginTop: 3,
    textAlign: 'right',
    fontFamily: fontFamilies.regular,
    fontSize: 10,
  },
  messageTimeMine: {
    color: colors.white + 'CC',
  },
  messageTimeTheirs: {
    color: colors.textSecondary,
  },
  quickReplies: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  quickReply: {
    flex: 1,
    minHeight: 34,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  quickReplyText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.navy,
    textAlign: 'center',
  },
  composer: {
    minHeight: 64,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingTop: 11,
    paddingBottom: 11,
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textPrimary,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.border,
  },
});
