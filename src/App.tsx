import { AnimatePresence } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AmbientMusicPlayer } from './components/AmbientMusicPlayer';
import { CountdownLanding } from './components/CountdownLanding';
import { CursorSparkleTrail } from './components/CursorSparkleTrail';
import { OpenedCapsuleView } from './components/OpenedCapsuleView';
import { StarfieldCanvas } from './components/StarfieldCanvas';
import { UnlockCeremony } from './components/UnlockCeremony';
import type { CapsuleStatus, FriendFull, FriendPublic } from './types';

export default function App() {
  const [status, setStatus] = useState<CapsuleStatus | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(0);
  const [featuredFriend, setFeaturedFriend] = useState<FriendPublic | null>(null);
  const [letterData, setLetterData] = useState<FriendFull | null>(null);
  const [letterLoading, setLetterLoading] = useState(false);
  const [letterError, setLetterError] = useState<string | null>(null);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [showCeremony, setShowCeremony] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const serverOffsetRef = useRef<number>(0);
  const previousClockUnlockedRef = useRef<boolean | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/capsule/status');
      if (!res.ok) throw new Error('Unable to reach server.');
      const data = (await res.json()) as CapsuleStatus;
      const serverMs = Date.parse(data.serverTimeIso);
      serverOffsetRef.current = serverMs - Date.now();
      setRemainingMs(data.remainingMs);

      if (previousClockUnlockedRef.current === false && data.clockUnlocked) {
        setShowCeremony(true);
        setIsEnvelopeOpen(true);
      }
      previousClockUnlockedRef.current = data.clockUnlocked;
      setStatus(data);
      setLoadError(null);
      return data;
    } catch {
      setLoadError('Please refresh the page to continue.');
      return null;
    }
  }, []);

  const fetchFeaturedFriend = useCallback(async () => {
    try {
      const res = await fetch('/api/friends');
      if (!res.ok) return null;
      const data = await res.json();
      const list = (data.friends as FriendPublic[]) ?? [];
      const chosen = list.find((f) => f.isFeatured) ?? list[0] ?? null;
      setFeaturedFriend(chosen);
      return chosen;
    } catch {
      return null;
    }
  }, []);

  const fetchLetter = useCallback(async (friendId: number) => {
    setLetterLoading(true);
    setLetterError(null);
    try {
      const res = await fetch(`/api/friends/${friendId}/letter`);
      const data = await res.json();
      if (!res.ok) {
        setLetterError(data?.error || 'Unlocks at midnight on January 1, 2027.');
        setLetterLoading(false);
        return false;
      }
      setLetterData(data.friend as FriendFull);
      setLetterLoading(false);
      return true;
    } catch {
      setLetterError('Could not open the letter right now.');
      setLetterLoading(false);
      return false;
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    fetchFeaturedFriend();

    const syncInterval = setInterval(() => {
      fetchStatus();
    }, 30_000);
    return () => clearInterval(syncInterval);
  }, [fetchStatus, fetchFeaturedFriend]);

  useEffect(() => {
    if (!status || status.clockUnlocked) return;
    const unlockMs = Date.parse(status.unlockTimeIso);

    const ticker = setInterval(() => {
      const serverNow = Date.now() + serverOffsetRef.current;
      const diff = Math.max(0, unlockMs - serverNow);
      setRemainingMs(diff);

      if (diff === 0 && !status.clockUnlocked) {
        fetchStatus();
        fetchFeaturedFriend();
      }
    }, 1000);

    return () => clearInterval(ticker);
  }, [status, fetchStatus, fetchFeaturedFriend]);

  useEffect(() => {
    if (status?.clockUnlocked && featuredFriend && !letterData && !letterLoading && !letterError) {
      fetchLetter(featuredFriend.id);
    }
  }, [status?.clockUnlocked, featuredFriend, letterData, letterLoading, letterError, fetchLetter]);

  const handleOpenEnvelope = useCallback(async () => {
    const target = featuredFriend ?? (await fetchFeaturedFriend());
    if (!target) return;
    setShowCeremony(true);
    setIsEnvelopeOpen(true);
    await fetchLetter(target.id);
  }, [featuredFriend, fetchFeaturedFriend, fetchLetter]);

  const handleCeremonyComplete = useCallback(() => {
    setShowCeremony(false);
  }, []);

  const handleBack = useCallback(() => {
    setIsEnvelopeOpen(false);
  }, []);

  if (!status && !loadError) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#040B14]">
        <StarfieldCanvas />
        <p className="relative z-10 font-display italic text-2xl text-[#E8C48A]">
          Preparing the night sky...
        </p>
      </div>
    );
  }

  if (loadError && !status) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#040B14] px-6 text-center">
        <StarfieldCanvas />
        <div className="relative z-10 max-w-md">
          <p className="font-display text-3xl text-[#FAF5EC]">The 12:00 Time Capsule</p>
          <p className="mt-3 text-sm text-[#B0C2CF]">{loadError}</p>
        </div>
      </div>
    );
  }

  const canOpenNow = Boolean(status?.isDesignMode || status?.clockUnlocked);
  const showOpened = Boolean(status?.clockUnlocked) || isEnvelopeOpen;

  return (
    <div className="relative min-h-screen bg-[#040B14] text-[#FAF5EC]">
      <StarfieldCanvas />
      <CursorSparkleTrail />
      <AmbientMusicPlayer />

      <AnimatePresence>
        {showCeremony && <UnlockCeremony onComplete={handleCeremonyComplete} />}
      </AnimatePresence>

      {!showOpened ? (
        <CountdownLanding
          remainingMs={remainingMs}
          canOpenNow={canOpenNow}
          friendName={featuredFriend?.name || 'Vishrutha'}
          onOpenEnvelope={handleOpenEnvelope}
        />
      ) : (
        <OpenedCapsuleView
          friend={letterData}
          loading={letterLoading}
          errorMsg={letterError}
          onBack={handleBack}
        />
      )}
    </div>
  );
}
