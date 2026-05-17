import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchAnnouncements = createAsyncThunk(
  'announcements/fetch',
  async (sectionId, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/announcements', { params: { sectionId } });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch announcements');
    }
  }
);

export const fetchLatestAnnouncements = createAsyncThunk(
  'announcements/fetchLatest',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/announcements/latest');
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch announcements');
    }
  }
);

export const createAnnouncement = createAsyncThunk(
  'announcements/create',
  async (announcementData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/announcements', announcementData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create announcement');
    }
  }
);

const announcementSlice = createSlice({
  name: 'announcements',
  initialState: { items: [], latest: [], loading: false, error: null },
  reducers: {
    addAnnouncement: (state, action) => {
      state.items.unshift(action.payload);
      state.latest.unshift(action.payload);
    },
    addAnnouncementFromSocket: (state, action) => {
      if (!state.items.find(a => a._id === action.payload._id)) {
        state.items.unshift(action.payload);
        state.latest.unshift(action.payload);
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnnouncements.pending, (state) => { state.loading = true; })
      .addCase(fetchAnnouncements.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchAnnouncements.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchLatestAnnouncements.fulfilled, (state, action) => {
        state.latest = action.payload;
      })
      .addCase(createAnnouncement.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      });
  }
});

export const { addAnnouncement, addAnnouncementFromSocket } = announcementSlice.actions;
export default announcementSlice.reducer;