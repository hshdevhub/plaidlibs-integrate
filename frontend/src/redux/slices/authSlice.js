import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '../../lib/supabase';

const persistFromSession = (session) => {
  if (!session) return null;
  localStorage.setItem('accessToken', session.access_token);
  localStorage.setItem('refreshToken', session.refresh_token);
  return session;
};

// Google and Apple put the account photo in user_metadata under different keys.
// It is only a fallback — an uploaded avatar (profiles.avatar_b2_key, via
// /api/me) always wins.
const oauthAvatar = (meta = {}) => meta.avatar_url || meta.picture || null;

const clearPersist = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
};

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ username, password }, { rejectWithValue }) => {
    const email = username.includes('@') ? username : `${username}@plaidlibs.local`;
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return rejectWithValue(error.message);
    persistFromSession(data.session);
    return {
      access_token: data.session?.access_token,
      refresh_token: data.session?.refresh_token,
      id: data.user?.id,
      email: data.user?.email,
      username: data.user?.user_metadata?.username || username,
      full_name: data.user?.user_metadata?.full_name || '',
      oauth_avatar_url: oauthAvatar(data.user?.user_metadata),
    };
  }
);

export const signupUser = createAsyncThunk(
  'auth/signupUser',
  async ({ full_name, username, email, password }, { rejectWithValue }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name, username },
        // Without this, the confirmation link uses the project's Site URL, which
        // defaults to localhost — so confirming from a real deployment dropped
        // the user on a dead address. Deriving it from the current origin keeps
        // local dev, dev.plaidlibs.com and production each sending users back to
        // themselves. The origin must also be listed under Supabase
        // Authentication -> URL Configuration, or the link is rejected.
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) return rejectWithValue(error.message);
    persistFromSession(data.session);
    return {
      access_token: data.session?.access_token || null,
      refresh_token: data.session?.refresh_token || null,
      id: data.user?.id,
      email: data.user?.email,
      username,
      full_name,
    };
  }
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  await supabase.auth.signOut();
  clearPersist();
  return true;
});

export const fetchUserProfile = createAsyncThunk(
  'auth/fetchUserProfile',
  async (_, { rejectWithValue }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error) return rejectWithValue(error.message);
    if (!data?.user) return rejectWithValue('No user');
    const meta = data.user.user_metadata || {};
    return {
      id: data.user.id,
      email: data.user.email,
      username: meta.username || data.user.email?.split('@')[0],
      full_name: meta.full_name || '',
      oauth_avatar_url: oauthAvatar(meta),
    };
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    accessToken: localStorage.getItem('accessToken') || null,
    refreshToken: localStorage.getItem('refreshToken') || null,
    user: (() => {
      try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
    })(),
    hydrated: false,
    isLoading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.error = null;
      clearPersist();
    },
    // Pages show `error` once when it appears, then clear it. Left set, every
    // auth page that mounts afterwards (Register, back to Login…) showed the
    // same stale "Email not confirmed" again.
    clearAuthError: (state) => {
      state.error = null;
    },
    // Uploaded avatar URL from /api/me or the profile page; null clears it.
    avatarChanged: (state, action) => {
      if (!state.user) return;
      state.user.avatar_url = action.payload || null;
      localStorage.setItem('user', JSON.stringify(state.user));
    },
    sessionApplied: (state, action) => {
      const session = action.payload;
      state.hydrated = true;
      if (session?.access_token) {
        state.accessToken = session.access_token;
        state.refreshToken = session.refresh_token;
        const u = session.user;
        if (u) {
          const meta = u.user_metadata || {};
          const merged = {
            id: u.id,
            email: u.email,
            username: meta.username || u.email?.split('@')[0],
            full_name: meta.full_name || '',
            oauth_avatar_url: oauthAvatar(meta),
            access_token: session.access_token,
            refresh_token: session.refresh_token,
          };
          state.user = { ...(state.user || {}), ...merged };
          localStorage.setItem('user', JSON.stringify(state.user));
        }
        localStorage.setItem('accessToken', session.access_token);
        localStorage.setItem('refreshToken', session.refresh_token);
      } else {
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        clearPersist();
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.accessToken = action.payload.access_token;
        state.refreshToken = action.payload.refresh_token;
        state.user = action.payload;
        localStorage.setItem('user', JSON.stringify(action.payload));
      })
      .addCase(loginUser.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })

      .addCase(signupUser.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.accessToken = action.payload.access_token;
        state.refreshToken = action.payload.refresh_token;
        state.user = action.payload;
        localStorage.setItem('user', JSON.stringify(action.payload));
      })
      .addCase(signupUser.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })

      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null; state.accessToken = null; state.refreshToken = null; state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.user = null; state.accessToken = null; state.refreshToken = null;
        state.error = action.payload; clearPersist();
      })

      .addCase(fetchUserProfile.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem('user', JSON.stringify(state.user));
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.isLoading = false; state.error = action.payload;
      });
  },
});

export const { logout, sessionApplied, avatarChanged, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
