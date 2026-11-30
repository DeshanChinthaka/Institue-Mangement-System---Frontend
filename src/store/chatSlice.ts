// [MODIFIED] src/store/chatSlice.ts
// Before: four made-up channels and six made-up messages that only lived in the browser.
// Now: one channel per class the user belongs to (GET /chat/channels) and the class chat history
// from the database (GET/POST /classes/{classId}/chat). The chat page polls for new messages.
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from './index';
import { ChatMessage } from '../types';
import { chatApi, ChatChannelDTO } from '../api/services';

export interface ChatChannel {
  id: string;
  name: string;
  type: 'class' | 'direct';
  subject?: string;
  avatar?: string;
  lastMessage?: string;
  lastTime?: string;
  unreadCount: number;
  // [ADDED]
  batch?: string | null;
  teacherName?: string;
  memberCount?: number;
  lastMessageId?: string | null;
}

interface ChatState {
  channels: ChatChannel[];
  messages: ChatMessage[];
  activeChannelId: string;
  loadingChannels: boolean; // [ADDED]
  loadingMessages: boolean; // [ADDED]
  error: string | null; // [ADDED]
}

const initialState: ChatState = {
  channels: [],
  messages: [],
  activeChannelId: '',
  loadingChannels: false,
  loadingMessages: false,
  error: null,
};

// ---- "seen" markers: last message id the user has seen per channel, kept per user in localStorage
const seenKey = (userId: string) => `chatSeen:${userId}`;
const readSeen = (userId: string): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(seenKey(userId)) ?? '{}') as Record<string, string>;
  } catch {
    return {};
  }
};
const writeSeen = (userId: string, channelId: string, messageId: string | null | undefined) => {
  if (!messageId) return;
  try {
    const all = readSeen(userId);
    all[channelId] = messageId;
    localStorage.setItem(seenKey(userId), JSON.stringify(all));
  } catch {
    /* storage unavailable: unread dots just reset on refresh */
  }
};

const channelAvatar = (name: string) =>
  `https://ui-avatars.com/api/?background=e0e7ff&color=3730a3&bold=true&name=${encodeURIComponent(name)}`;

// GET /chat/channels
export const fetchChannels = createAsyncThunk<
  { channels: ChatChannelDTO[]; seen: Record<string, string> },
  void,
  { state: RootState }
>('chat/fetchChannels', async (_, { getState }) => {
  const channels = await chatApi.channels();
  return { channels, seen: readSeen(getState().auth.currentUser.id) };
});

// GET /classes/{id}/chat
export const fetchMessages = createAsyncThunk<
  { channelId: string; messages: ChatMessage[] },
  { channelId: string; silent?: boolean },
  { state: RootState }
>('chat/fetchMessages', async ({ channelId }, { getState }) => {
  const messages = await chatApi.getMessages(channelId);
  const last = messages[messages.length - 1];
  writeSeen(getState().auth.currentUser.id, channelId, last?.id);
  return { channelId, messages };
});

// POST /classes/{id}/chat
export const sendMessageApi = createAsyncThunk<ChatMessage, { channelId: string; content: string }, { state: RootState }>(
  'chat/sendMessage',
  async ({ channelId, content }, { getState }) => {
    const saved = await chatApi.sendMessage(channelId, { content });
    writeSeen(getState().auth.currentUser.id, channelId, saved.id);
    return saved;
  }
);

export const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setActiveChannel: (state, action: PayloadAction<string>) => {
      state.activeChannelId = action.payload;
      const chan = state.channels.find((c) => c.id === action.payload);
      if (chan) chan.unreadCount = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChannels.pending, (state) => {
        state.loadingChannels = true;
      })
      .addCase(fetchChannels.fulfilled, (state, action) => {
        const { channels, seen } = action.payload;
        state.loadingChannels = false;
        state.error = null;
        state.channels = channels.map((c) => ({
          id: c.id,
          name: c.name,
          type: 'class',
          subject: c.subject,
          batch: c.batch,
          teacherName: c.teacherName,
          memberCount: c.memberCount,
          avatar: channelAvatar(c.subject || c.name),
          lastMessage: c.lastMessage ?? undefined,
          lastTime: c.lastTime ?? undefined,
          lastMessageId: c.lastMessageId,
          // a dot (1) when the newest message is one this user has not opened yet
          unreadCount:
            c.id !== state.activeChannelId && c.lastMessageId && seen[c.id] !== c.lastMessageId ? 1 : 0,
        }));
        if (!state.channels.some((c) => c.id === state.activeChannelId)) {
          state.activeChannelId = state.channels[0]?.id ?? '';
        }
      })
      .addCase(fetchChannels.rejected, (state, action) => {
        state.loadingChannels = false;
        state.error = action.error.message ?? 'Could not load chat channels';
      })
      .addCase(fetchMessages.pending, (state, action) => {
        if (!action.meta.arg.silent) state.loadingMessages = true;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        const { channelId, messages } = action.payload;
        state.loadingMessages = false;
        state.messages = [...state.messages.filter((m) => m.channelId !== channelId), ...messages];
        const chan = state.channels.find((c) => c.id === channelId);
        const last = messages[messages.length - 1];
        if (chan) {
          chan.unreadCount = 0;
          if (last) {
            chan.lastMessage = last.content;
            chan.lastTime = last.timestamp;
            chan.lastMessageId = last.id;
          }
        }
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.loadingMessages = false;
        if (!action.meta.arg.silent) state.error = action.error.message ?? 'Could not load messages';
      })
      .addCase(sendMessageApi.fulfilled, (state, action) => {
        const msg = action.payload;
        if (!state.messages.some((m) => m.id === msg.id)) state.messages.push(msg);
        const chan = state.channels.find((c) => c.id === msg.channelId);
        if (chan) {
          chan.lastMessage = msg.content;
          chan.lastTime = 'Just now';
          chan.lastMessageId = msg.id;
        }
      });
  },
});

// [CHANGED] sendMessage (local only) was removed: use sendMessageApi
export const { setActiveChannel } = chatSlice.actions;
export default chatSlice.reducer;
