import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const generatePlaidMaGen = createAsyncThunk(
  'plaidmagen/generate',
  async ({ action = 'new_style', style, format, additional_prompt, enhancement_tag = '', story = '' }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.accessToken;
      console.log(token, getState())
      const params = new URLSearchParams();
      params.append('action', action);
      params.append('style', style);
      params.append('format', format);
      params.append('additional_prompt', additional_prompt);
      params.append('enhancement_tag', enhancement_tag);
      params.append('story', story);

      const response = await axios.post('http://localhost:6003/v1/user/plaid-ma-gen', params, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept-Language': 'en',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      return response.data.data.urls;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Image generation failed');
    }
  }
);

const plaidmagenSlice = createSlice({
  name: 'plaidmagen',
  initialState: {
    urls: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    clearGeneratedImages: (state) => {
      state.urls = [];
      state.error = null;
      state.isLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generatePlaidMaGen.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(generatePlaidMaGen.fulfilled, (state, action) => {
        state.isLoading = false;
        state.urls = action.payload;
      })
      .addCase(generatePlaidMaGen.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearGeneratedImages } = plaidmagenSlice.actions;
export default plaidmagenSlice.reducer;
