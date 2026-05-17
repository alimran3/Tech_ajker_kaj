import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchSections = createAsyncThunk('sections/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/sections');
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch sections');
  }
});

export const fetchAllSections = createAsyncThunk('sections/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/sections/all');
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch sections');
  }
});

export const createSection = createAsyncThunk('sections/create', async (sectionData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/sections', sectionData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create section');
  }
});

export const enrollSection = createAsyncThunk('sections/enroll', async (sectionId, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/sections/${sectionId}/enroll`);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to enroll');
  }
});

export const joinSectionByCode = createAsyncThunk('sections/join', async (code, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/sections/join', { code });
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to join section');
  }
});

export const fetchSectionById = createAsyncThunk('sections/fetchById', async (sectionId, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/sections/${sectionId}`);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch section');
  }
});

const sectionSlice = createSlice({
  name: 'sections',
  initialState: { items: [], current: null, loading: false, error: null },
  reducers: {
    setCurrentSection: (state, action) => {
      state.current = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSections.pending, (state) => { state.loading = true; })
      .addCase(fetchSections.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchSections.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(fetchAllSections.pending, (state) => { state.loading = true; })
      .addCase(fetchAllSections.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchAllSections.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createSection.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(enrollSection.fulfilled, (state, action) => {
        const section = state.items.find(s => s._id === action.payload.section?._id || s._id === action.payload.section);
        if (section && !section.students?.includes(action.payload.studentId)) {
          section.students.push(action.payload.studentId);
        }
      })
      .addCase(joinSectionByCode.fulfilled, (state, action) => {
        if (action.payload.section && !state.items.find(s => s._id === action.payload.section._id)) {
          state.items.push(action.payload.section);
        }
      })
      .addCase(fetchSectionById.fulfilled, (state, action) => {
        state.current = action.payload;
      });
  }
});

export const { setCurrentSection } = sectionSlice.actions;
export default sectionSlice.reducer;