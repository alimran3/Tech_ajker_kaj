import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchContent = createAsyncThunk('content/fetch', async (sectionId, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/content/section/${sectionId}`);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch content');
  }
});

export const trackContentView = createAsyncThunk('content/view', async ({ contentId, duration }, { rejectWithValue }) => {
  try {
    await api.post(`/content/${contentId}/view`, { duration });
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to track view');
  }
});

const contentSlice = createSlice({
  name: 'content',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchContent.pending, (state) => { state.loading = true; })
      .addCase(fetchContent.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchContent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  }
});

export default contentSlice.reducer;