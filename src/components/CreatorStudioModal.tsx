import { AnimatePresence, motion } from 'framer-motion';
import {
  Eye,
  EyeOff,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useCallback, useEffect, useState } from 'react';
import type { FriendFull } from '../types';

interface CreatorStudioModalProps {
  open: boolean;
  hasAdminConfigured: boolean;
  authToken: string | null;
  isPreviewMode: boolean;
  clockUnlocked: boolean;
  onClose: () => void;
  onAuthChange: (token: string | null, previewMode: boolean) => void;
  onTriggerUnlockCeremony: () => void;
  onFriendsUpdated: () => void;
}

const STAR_SWATCHES = ['#F6E2B3', '#E8C98A', '#D9C2FF', '#F5C9B2', '#C5D8FF', '#B8F0D8'];

const EMPTY_FORM = {
  name: '',
  caption: 'A special person in my 2026.',
  starColor: '#E8C98A',
  posX: 50,
  posY: 50,
  photoUrl: '',
  greeting: '',
  quote: '',
  letter: '',
  signOff: 'With warm wishes,\nHarshal N Raj',
  isFeatured: false,
};

export function CreatorStudioModal({
  open,
  hasAdminConfigured,
  authToken,
  isPreviewMode,
  clockUnlocked,
  onClose,
  onAuthChange,
  onTriggerUnlockCeremony,
  onFriendsUpdated,
}: CreatorStudioModalProps) {
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [friends, setFriends] = useState<FriendFull[]>([]);
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadAdminFriends = useCallback(async () => {
    if (!authToken) return;
    try {
      const res = await fetch('/api/admin/friends', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setFriends(data.friends as FriendFull[]);
    } catch {
      // handled silently in modal
    }
  }, [authToken]);

  useEffect(() => {
    if (open && authToken) {
      loadAdminFriends();
    }
  }, [open, authToken, loadAdminFriends]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim() || authLoading) return;
    setAuthLoading(true);
    setAuthError(null);
    const endpoint = hasAdminConfigured ? '/api/admin/login' : '/api/admin/claim';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data?.error || 'Sign-in failed.');
        setAuthLoading(false);
        return;
      }
      setPassword('');
      onAuthChange(data.token as string, Boolean(data.previewUnlock));
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    setFriends([]);
    setEditingId(null);
    onAuthChange(null, false);
  };

  const handleTogglePreview = async (next: boolean) => {
    if (!authToken) return;
    try {
      const res = await fetch('/api/admin/preview', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ enabled: next }),
      });
      if (!res.ok) return;
      onAuthChange(authToken, next);
      if (next) {
        onClose();
        onTriggerUnlockCeremony();
      }
    } catch {
      // ignore
    }
  };

  const startNew = () => {
    setEditingId('new');
    setForm({
      ...EMPTY_FORM,
      posX: Math.round(18 + Math.random() * 64),
      posY: Math.round(20 + Math.random() * 60),
    });
    setStatusMsg(null);
  };

  const startEdit = (f: FriendFull) => {
    setEditingId(f.id);
    setForm({
      name: f.name,
      caption: f.caption,
      starColor: f.starColor,
      posX: f.posX,
      posY: f.posY,
      photoUrl: f.photoUrl,
      greeting: f.greeting,
      quote: f.quote,
      letter: f.letter,
      signOff: f.signOff,
      isFeatured: f.isFeatured,
    });
    setStatusMsg(null);
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !authToken) return;
    setUploading(true);
    setStatusMsg(null);

    try {
      const body = new FormData();
      body.append('photo', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
        body,
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data?.error || 'Upload failed.');
      } else {
        setForm((prev) => ({ ...prev, photoUrl: data.photoUrl as string }));
        setStatusMsg('Photo uploaded cleanly. Click Save to apply.');
      }
    } catch {
      setStatusMsg('Photo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveFriend = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken || !form.name.trim()) return;
    setSaving(true);
    setStatusMsg(null);

    try {
      const url = editingId === 'new' ? '/api/admin/friends' : `/api/admin/friends/${editingId}`;
      const method = editingId === 'new' ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data?.error || 'Could not save friend.');
      } else {
        await loadAdminFriends();
        onFriendsUpdated();
        setEditingId(null);
        setStatusMsg('Saved to your time capsule.');
      }
    } catch {
      setStatusMsg('Network error while saving.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFriend = async (id: number) => {
    if (!authToken) return;
    const res = await fetch(`/api/admin/friends/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      await loadAdminFriends();
      onFriendsUpdated();
      if (editingId === id) setEditingId(null);
    }
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#050712]/88 p-4 sm:p-6 backdrop-blur-md"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Creator Studio"
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative my-auto w-full max-w-4xl overflow-hidden rounded-3xl border border-[#E8C48A]/24 bg-[#071625] shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#E8C48A]/14 px-6 py-4 sm:px-8">
            <div>
              <p className="text-[11px] tracking-[0.2em] text-[#E8C48A]">Creator Studio</p>
              <h3 className="font-display text-2xl font-medium text-[#FAF5EC]">
                {authToken ? 'Manage Friends & Midnight Preview' : hasAdminConfigured ? 'Creator Sign In' : 'Create Your Creator Password'}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Creator Studio"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8C48A]/22 bg-[#0e273d] text-[#FAF5EC] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {!authToken ? (
            /* Authentication / First-run setup */
            <form onSubmit={handleAuthSubmit} className="mx-auto max-w-md px-6 py-10 text-center">
              <p className="text-sm leading-relaxed text-[#C7C2D5]">
                {hasAdminConfigured
                  ? 'Enter your creator password to preview the midnight unlock right now or update friends, photos, and letters.'
                  : 'Set a one-time creator password so only you can edit friends, upload photos, and preview letters before January 1, 2027, 12:00 AM IST.'}
              </p>

              <input
                type="password"
                required
                minLength={hasAdminConfigured ? 1 : 6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={hasAdminConfigured ? 'Creator password' : 'Choose a password (min 6 chars)'}
                className="mt-6 w-full rounded-xl border border-[#E8C98A]/24 bg-[#080B1A] px-4 py-3 text-sm text-[#F8F5F0] placeholder:text-[#7E7891] focus:border-[#E8C98A] focus:outline-none"
              />

              {authError && <p className="mt-3 text-xs text-[#F6B8A8]">{authError}</p>}

              <button
                type="submit"
                disabled={authLoading}
                className="shimmer-hover mt-6 w-full rounded-full bg-[#E8C98A] py-3 text-sm font-semibold text-[#151120] cursor-pointer disabled:opacity-60"
              >
                {authLoading
                  ? 'Verifying...'
                  : hasAdminConfigured
                    ? 'Sign In'
                    : 'Set Password & Open Studio'}
              </button>
            </form>
          ) : (
            /* Authenticated Friend Manager & Preview Controls */
            <div className="max-h-[78vh] overflow-y-auto px-6 py-6 sm:px-8">
              {/* Preview & Session Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8C98A]/20 bg-[#211638]/45 px-5 py-4">
                <div>
                  <p className="text-sm font-medium text-[#F8F5F0]">
                    {clockUnlocked
                      ? 'Public unlock is live (after midnight IST)'
                      : isPreviewMode
                        ? 'Preview unlock is active only for your session'
                        : 'Public site is safely locked until midnight IST'}
                  </p>
                  <p className="mt-0.5 text-xs text-[#B7B2C7]">
                    Friends cannot read letters from the API before January 1, 2027, 12:00 AM IST.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  {!clockUnlocked && (
                    <button
                      type="button"
                      onClick={() => handleTogglePreview(!isPreviewMode)}
                      className="shimmer-hover inline-flex items-center gap-2 rounded-full bg-[#E8C98A] px-4 py-2 text-xs font-semibold text-[#151120] cursor-pointer"
                    >
                      {isPreviewMode ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Exit Preview</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Preview Unlock</span>
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C98A]/25 px-3.5 py-2 text-xs text-[#D6CFDF] hover:text-[#F8F5F0] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {statusMsg && (
                <p className="mt-4 text-xs text-[#F6E2B3]">{statusMsg}</p>
              )}

              {/* Friends list + Editor split */}
              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
                <div className="md:col-span-5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-xl text-[#F8F5F0]">
                      Friends ({friends.length})
                    </h4>
                    <button
                      type="button"
                      onClick={startNew}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E8C98A]/35 px-3 py-1.5 text-xs text-[#F6E2B3] hover:bg-[#E8C98A]/10 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Friend</span>
                    </button>
                  </div>

                  <div className="mt-3 space-y-2">
                    {friends.map((f) => (
                      <div
                        key={f.id}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition-colors ${
                          editingId === f.id
                            ? 'border-[#E8C98A]/70 bg-[#211638]/75'
                            : 'border-[#E8C98A]/12 bg-[#0b0d1f]/70 hover:border-[#E8C98A]/35'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => startEdit(f)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                        >
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: f.starColor }}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#F8F5F0]">
                              {f.name}
                              {f.isFeatured ? ' · Featured' : ''}
                            </p>
                            <p className="truncate text-[11px] text-[#9C96AE]">
                              Star ({f.posX}%, {f.posY}%)
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFriend(f.id)}
                          aria-label={`Delete ${f.name}`}
                          className="ml-2 p-1.5 text-[#9C96AE] hover:text-[#F6B8A8] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-7">
                  {editingId === null ? (
                    <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#E8C98A]/20 p-8 text-center">
                      <p className="font-display text-2xl text-[#F8F5F0]">
                        Select a friend to customize
                      </p>
                      <p className="mt-2 max-w-xs text-xs text-[#9C96AE]">
                        Edit their photo, quote, personal New Year letter, and constellation star position.
                      </p>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSaveFriend}
                      className="space-y-4 rounded-2xl border border-[#E8C98A]/18 bg-[#0b0d1f]/80 p-5"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="block">
                          <span className="text-xs text-[#C7C2D5]">Name</span>
                          <input
                            type="text"
                            required
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-[#E8C98A]/20 bg-[#080B1A] px-3 py-2 text-sm text-[#F8F5F0] focus:border-[#E8C98A] focus:outline-none"
                          />
                        </label>
                        <label className="block">
                          <span className="text-xs text-[#C7C2D5]">Polaroid Caption</span>
                          <input
                            type="text"
                            value={form.caption}
                            onChange={(e) => setForm({ ...form, caption: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-[#E8C98A]/20 bg-[#080B1A] px-3 py-2 text-sm text-[#F8F5F0] focus:border-[#E8C98A] focus:outline-none"
                          />
                        </label>
                      </div>

                      {/* Photo URL / Google Drive Link or Upload */}
                      <div>
                        <span className="text-xs text-[#C7C2D5]">
                          Photograph (Google Drive link auto-converts, or upload file)
                        </span>
                        <div className="mt-1 flex flex-wrap gap-2">
                          <input
                            type="text"
                            value={form.photoUrl}
                            onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                            placeholder="https://drive.google.com/file/d/.../view or upload"
                            className="min-w-0 flex-1 rounded-lg border border-[#E8C98A]/20 bg-[#080B1A] px-3 py-2 text-xs text-[#F8F5F0] focus:border-[#E8C98A] focus:outline-none"
                          />
                          <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8C98A]/35 bg-[#211638]/65 px-3 py-2 text-xs text-[#F6E2B3] cursor-pointer hover:bg-[#211638]">
                            <Upload className="h-3.5 w-3.5" />
                            <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={handlePhotoUpload}
                              className="sr-only"
                            />
                          </label>
                        </div>
                        <p className="mt-1 text-[11px] text-[#9C96AE]">
                          Tip: For Google Drive photos, set sharing to “Anyone with the link can view”.
                        </p>
                      </div>

                      {/* Star color & constellation coordinates */}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <span className="text-xs text-[#C7C2D5]">Star Color</span>
                          <div className="mt-2 flex items-center gap-2">
                            {STAR_SWATCHES.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() => setForm({ ...form, starColor: hex })}
                                aria-label={`Star color ${hex}`}
                                className={`h-5 w-5 rounded-full cursor-pointer transition-transform ${
                                  form.starColor === hex
                                    ? 'scale-125 ring-2 ring-[#F8F5F0]'
                                    : 'opacity-75 hover:opacity-100'
                                }`}
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </div>
                        <label className="block">
                          <span className="text-xs text-[#C7C2D5]">Sky X ({form.posX}%)</span>
                          <input
                            type="range"
                            min={10}
                            max={90}
                            value={form.posX}
                            onChange={(e) => setForm({ ...form, posX: Number(e.target.value) })}
                            className="mt-2 w-full accent-[#E8C98A]"
                          />
                        </label>
                        <label className="block">
                          <span className="text-xs text-[#C7C2D5]">Sky Y ({form.posY}%)</span>
                          <input
                            type="range"
                            min={14}
                            max={86}
                            value={form.posY}
                            onChange={(e) => setForm({ ...form, posY: Number(e.target.value) })}
                            className="mt-2 w-full accent-[#E8C98A]"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="block">
                          <span className="text-xs text-[#C7C2D5]">Greeting</span>
                          <input
                            type="text"
                            value={form.greeting}
                            onChange={(e) => setForm({ ...form, greeting: e.target.value })}
                            placeholder="Dear Friend,"
                            className="mt-1 w-full rounded-lg border border-[#E8C98A]/20 bg-[#080B1A] px-3 py-2 text-sm text-[#F8F5F0] focus:border-[#E8C98A] focus:outline-none"
                          />
                        </label>
                        <label className="block">
                          <span className="text-xs text-[#C7C2D5]">Quote</span>
                          <input
                            type="text"
                            value={form.quote}
                            onChange={(e) => setForm({ ...form, quote: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-[#E8C98A]/20 bg-[#080B1A] px-3 py-2 text-sm text-[#F8F5F0] focus:border-[#E8C98A] focus:outline-none"
                          />
                        </label>
                      </div>

                      <label className="block">
                        <span className="text-xs text-[#C7C2D5]">Personalized Letter</span>
                        <textarea
                          rows={6}
                          value={form.letter}
                          onChange={(e) => setForm({ ...form, letter: e.target.value })}
                          placeholder="Write your heartfelt New Year letter here..."
                          className="mt-1 w-full rounded-lg border border-[#E8C98A]/20 bg-[#080B1A] px-3 py-2.5 text-sm leading-relaxed text-[#F8F5F0] focus:border-[#E8C98A] focus:outline-none"
                        />
                      </label>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-center">
                        <label className="block">
                          <span className="text-xs text-[#C7C2D5]">Sign-off</span>
                          <textarea
                            rows={2}
                            value={form.signOff}
                            onChange={(e) => setForm({ ...form, signOff: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-[#E8C98A]/20 bg-[#080B1A] px-3 py-2 text-sm text-[#F8F5F0] focus:border-[#E8C98A] focus:outline-none"
                          />
                        </label>

                        <label className="inline-flex items-center gap-2 text-xs text-[#D6CFDF] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.isFeatured}
                            onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                            className="h-4 w-4 accent-[#E8C98A]"
                          />
                          <span>Featured central star</span>
                        </label>
                      </div>

                      <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-full border border-[#E8C98A]/20 px-4 py-2 text-xs text-[#C7C2D5] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={saving}
                          className="shimmer-hover inline-flex items-center gap-1.5 rounded-full bg-[#E8C98A] px-5 py-2 text-xs font-semibold text-[#151120] cursor-pointer disabled:opacity-60"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>{saving ? 'Saving...' : 'Save Friend'}</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
