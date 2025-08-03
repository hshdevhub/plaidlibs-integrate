import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const fetchInputsByModule = createAsyncThunk(
  'inputs/fetchInputsByModule',
  async (moduleType, { rejectWithValue }) => {
    try {
      const response = await axios.get(`http://localhost:6003/v1/user/inputs?module_type=${moduleType}`, {
        headers: {
          'Accept': '*/*',
          'Accept-Language': 'en',
        },
      });
      return response.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch input options');
    }
  }
);

const inputsSlice = createSlice({
  name: 'inputs',
  initialState: {
    inputData: {},
    isLoading: false,
    error: null,
  },
  reducers: {
    clearInputs: (state) => {
      state.inputData = {};
      state.isLoading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInputsByModule.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchInputsByModule.fulfilled, (state, action) => {
        state.isLoading = false;
        state.inputData = action.payload;
      })
      .addCase(fetchInputsByModule.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearInputs } = inputsSlice.actions;
export default inputsSlice.reducer;
