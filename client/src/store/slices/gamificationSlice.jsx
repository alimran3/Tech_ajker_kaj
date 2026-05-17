import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchLeaderboard = createAsyncThunk(
  'gamification/leaderboard',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/gamification/leaderboard');
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch leaderboard');
    }
  }
);

const gamificationSlice = createSlice({
  name: 'gamification',
  initialState: { leaderboard: [], loading: false },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchLeaderboard.pending, state => { state.loading = true; })
      .addCase(fetchLeaderboard.fulfilled, (state, action) => {
        state.loading = false;
        state.leaderboard = action.payload;
      });
  }
});

export default gamificationSlice.reducer;