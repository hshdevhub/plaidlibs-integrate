import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../lib/api';

export const generatePlaidMaGen = createAsyncThunk(
  'plaidmagen/generate',
  async ({ style, format, additional_prompt, story = '' }, { rejectWithValue }) => {
    try {
      const sizeMap = {
        Square: '1024x1024',
        Portrait: '1024x1536',
        Landscape: '1536x1024',
        Story: '1024x1536',
      };
      const sizeKey = Object.keys(sizeMap).find((k) =>
        (format || '').toLowerCase().includes(k.toLowerCase())
      );
      const size = sizeMap[sizeKey] || '1024x1024';

      const fullPrompt = [
        style ? `Style: ${style}.` : '',
        format ? `Format: ${format}.` : '',
        additional_prompt || '',
        story ? `\nStory context: ${story}` : '',
      ]
        .filter(Boolean)
        .join(' ')
        .trim();

      const data = await api.image({ prompt: fullPrompt, size, quality: 'medium', n: 1 });
      const urls = (data || [])
        .map((d) => d.url || (d.b64_json ? `data:image/png;base64,${d.b64_json}` : null))
        .filter(Boolean);

      // Best-effort persistence — if not signed in or B2 missing, the UI still gets the image.
      for (const url of urls) {
        try {
          const isData = url.startsWith('data:');
          await api.saveImage({
            ...(isData ? { image_b64: url } : { image_url: url }),
            prompt: fullPrompt,
          });
        } catch (_err) {
          // Silently skip — user might not be signed in or B2 not configured.
        }
      }

      return urls;
    } catch (err) {
      return rejectWithValue(err.message || 'Image generation failed');
    }
  }
);

const plaidmagenSlice = createSlice({
  name: 'plaidmagen',
  initialState: { urls: [], isLoading: false, error: null },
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
