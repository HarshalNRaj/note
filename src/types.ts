export interface CapsuleStatus {
  isUnlocked: boolean;
  clockUnlocked: boolean;
  isDesignMode: boolean;
  isPreviewMode: boolean;
  isOwnerAuthenticated: boolean;
  hasAdminConfigured: boolean;
  serverTimeIso: string;
  unlockTimeIso: string;
  unlockTimeIstDisplay: string;
  remainingMs: number;
  timezone: string;
}

export interface FriendPublic {
  id: number;
  name: string;
  slug: string;
  caption: string;
  starColor: string;
  posX: number;
  posY: number;
  photoUrl: string;
  isFeatured: boolean;
  sortOrder: number;
  isLetterLocked: boolean;
}

export interface FriendFull extends FriendPublic {
  greeting: string;
  quote: string;
  letter: string;
  signOff: string;
}

export interface MainWish {
  title: string;
  paragraphs: string[];
  closing: string;
  signOff: string;
}

export interface SkyWish {
  id: number;
  authorName: string;
  wishText: string;
  posX: number;
  posY: number;
  createdAt: string;
}
