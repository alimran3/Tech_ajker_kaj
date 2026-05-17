import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchQuiz = createAsyncThunk(
  'quiz/fetch',
  async (quizId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/quizzes/${quizId}`);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch quiz');
    }
  }
);

export const submitQuiz = createAsyncThunk(
  'quiz/submit',
  async ({ quizId, answers }, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/quizzes/${quizId}/submit`, { answers });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to submit quiz');
    }
  }
);

const quizSlice = createSlice({
  name: 'quiz',
  initialState: { currentQuiz: null, lastSubmission: null, loading: false },
  reducers: {
    clearQuiz: state => { state.currentQuiz = null; state.lastSubmission = null; }
  },
  extraReducers: builder => {
    builder
      .addCase(fetchQuiz.pending, state => { state.loading = true; })
      .addCase(fetchQuiz.fulfilled, (state, action) => {
        state.loading = false;
        state.currentQuiz = action.payload;
      })
      .addCase(submitQuiz.fulfilled, (state, action) => {
        state.lastSubmission = action.payload;
      });
  }
});

export const { clearQuiz } = quizSlice.actions;
export default quizSlice.reducer;