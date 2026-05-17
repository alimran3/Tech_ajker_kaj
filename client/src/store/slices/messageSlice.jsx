import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchMessages = createAsyncThunk(
  'messages/fetch',
  async ({ userId }, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/messages', { params: { userId } });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch messages');
    }
  }
);

export const sendMessage = createAsyncThunk(
  'messages/send',
  async ({ content, receiver }, { rejectWithValue }) => {
    try {
      console.log('Sending message:', { content, receiver });
      const { data } = await api.post('/messages', { content, receiver });
      console.log('Message sent response:', data);
      return data;
    } catch (error) {
      console.error('Message send error:', error.response || error);
      return rejectWithValue(error.response?.data?.message || error.message || 'Failed to send message');
    }
  }
);

const messageSlice = createSlice({
  name: 'messages',
  initialState: { conversations: [], activeChat: null, loading: false, error: null },
  reducers: {
    setActiveChat: (state, action) => { state.activeChat = action.payload; },
    clearError: (state) => { state.error = null; },
    addMessageFromSocket: (state, action) => {
      if (action.payload && !state.conversations.find(m => m._id === action.payload._id)) {
        state.conversations.push(action.payload);
      }
    }
  },
  extraReducers: builder => {
    builder
      .addCase(fetchMessages.pending, state => { state.loading = true; state.error = null; })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.conversations = action.payload || [];
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(sendMessage.pending, state => { state.error = null; })
      .addCase(sendMessage.fulfilled, (state, action) => {
        if (action.payload) {
          state.conversations.push(action.payload);
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.error = action.payload;
      });
  }
});

export const { setActiveChat, clearError, addMessageFromSocket } = messageSlice.actions;
export default messageSlice.reducer;