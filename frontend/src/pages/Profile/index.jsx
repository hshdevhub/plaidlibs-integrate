import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../../lib/api';
import { avatarSrc, cropAvatar } from '../../lib/avatar';
import { avatarChanged } from '../../redux/slices/authSlice';
import { useSnackbar } from '../../context/SnackbarContext';
import useMe from '../../hooks/useMe';

// Anything bigger is almost certainly a raw camera file; it gets cropped and
// shrunk before upload, but decoding a huge file can stall a phone.
const MAX_PICK_BYTES = 15 * 1024 * 1024;

export default function Profile() {
  const dispatch = useDispatch();
  const { showSnackbar } = useSnackbar();
  const user = useSelector((s) => s.auth.user);
  const { me } = useMe();
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(null); // 'upload' | 'remove' | null

  const name = user?.full_name || user?.username || user?.email?.split('@')[0] || 'Friend';
  const plan = me?.plan || user?.plan;
  const hasUpload = Boolean(user?.avatar_url);

  const onPick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // let the same file be picked again after an error
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showSnackbar('Please choose an image file.', 'error');
      return;
    }
    if (file.size > MAX_PICK_BYTES) {
      showSnackbar('That image is too large (max 15 MB).', 'error');
      return;
    }
    setBusy('upload');
    try {
      const dataUrl = await cropAvatar(file);
      const res = await api.uploadAvatar(dataUrl);
      dispatch(avatarChanged(res?.avatar_url));
      showSnackbar('Profile picture updated', 'success');
    } catch (err) {
      showSnackbar(err.message || 'Could not update your picture', 'error');
    } finally {
      setBusy(null);
    }
  };

  const onRemove = async () => {
    setBusy('remove');
    try {
      await api.removeAvatar();
      dispatch(avatarChanged(null));
      showSnackbar('Profile picture removed', 'success');
    } catch (err) {
      showSnackbar(err.message || 'Could not remove your picture', 'error');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="min-h-full bg-[#F4F1E9] text-[#1f1f1f] px-4 md:px-12 py-10">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold font-[YoungSerif] text-[#A72939] mb-6">Profile</h1>

        <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col sm:flex-row items-center gap-6">
          <div className="relative flex-shrink-0">
            <img
              src={avatarSrc(user)}
              alt={name}
              className={`w-28 h-28 rounded-full object-cover border-2 border-[#A72939]/20 ${busy ? 'opacity-50' : ''}`}
            />
            {busy === 'upload' && (
              <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-[#A72939]">
                Uploading…
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0 text-center sm:text-left">
            <p className="text-xl font-semibold truncate">{name}</p>
            <p className="text-sm text-gray-500 truncate">{user?.email}</p>
            {plan && (
              <p className="text-xs text-gray-500 mt-1">
                {plan[0].toUpperCase() + plan.slice(1)} plan ·{' '}
                <Link to="/dashboard/subscription" className="text-[#A72939] underline">
                  Manage
                </Link>
              </p>
            )}

            <div className="flex flex-wrap gap-2 mt-4 justify-center sm:justify-start">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif"
                onChange={onPick}
                className="hidden"
              />
              <button
                onClick={() => fileRef.current?.click()}
                disabled={Boolean(busy)}
                className="bg-[#A72939] hover:bg-[#8a1d2b] disabled:opacity-40 text-white px-4 py-2 rounded-lg text-sm font-semibold"
              >
                {busy === 'upload' ? 'Uploading…' : 'Change photo'}
              </button>
              {hasUpload && (
                <button
                  onClick={onRemove}
                  disabled={Boolean(busy)}
                  className="border border-gray-300 hover:bg-gray-50 disabled:opacity-40 px-4 py-2 rounded-lg text-sm font-semibold text-gray-700"
                >
                  {busy === 'remove' ? 'Removing…' : 'Remove'}
                </button>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-2">JPEG, PNG or WebP. We'll crop it to a square.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
