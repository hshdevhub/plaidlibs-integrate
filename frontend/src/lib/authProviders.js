import { supabase } from './supabase';

// Social sign-in is opt-in per environment. A provider only renders once it is
// listed here AND enabled in the Supabase dashboard with this origin registered
// as a redirect URL — otherwise the button would be decorative, which is exactly
// the "control that does nothing" problem this replaces.
//
//   VITE_AUTH_PROVIDERS=google,apple
//
// Left unset, no social buttons render at all and email auth stands alone.
const configured = (import.meta.env.VITE_AUTH_PROVIDERS || '')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

export const isProviderEnabled = (name) => configured.includes(name);
export const anyProviderEnabled = () => configured.length > 0;

export async function signInWithProvider(provider) {
  if (!isProviderEnabled(provider)) {
    throw new Error(`${provider} sign-in is not enabled for this environment`);
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: `${window.location.origin}/auth/callback` },
  });
  if (error) throw error;
}

export async function requestPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw error;
}

// For someone who signed up but never clicked the link (or lost the email).
// The new link returns to whichever deployment they're on, like signUp's.
export async function resendConfirmation(email) {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
  });
  if (error) throw error;
}

export async function updatePassword(password) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}
