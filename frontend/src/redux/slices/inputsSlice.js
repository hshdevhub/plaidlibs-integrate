import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const MOCK_INPUTS = {
  plaid_ma_gen: {
    formats: [
      { uuid: 'fmt-square', name: 'Square (1:1)', order: 1 },
      { uuid: 'fmt-portrait', name: 'Portrait (3:4)', order: 2 },
      { uuid: 'fmt-landscape', name: 'Landscape (16:9)', order: 3 },
      { uuid: 'fmt-story', name: 'Story (9:16)', order: 4 },
    ],
    styles: [
      { uuid: 'style-vintage', name: 'Vintage Plaid', order: 1 },
      { uuid: 'style-modern', name: 'Modern Minimal', order: 2 },
      { uuid: 'style-bold', name: 'Bold & Bright', order: 3 },
      { uuid: 'style-classic', name: 'Classic Tartan', order: 4 },
      { uuid: 'style-pastel', name: 'Pastel Dream', order: 5 },
    ],
  },
};

export const fetchInputsByModule = createAsyncThunk(
  'inputs/fetchInputsByModule',
  async (moduleType) => {
    await delay(150);
    return MOCK_INPUTS[moduleType] || { formats: [], styles: [] };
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
