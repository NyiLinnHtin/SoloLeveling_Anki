export type Rank = "E" | "D" | "C" | "B" | "A" | "S" | "National Level";

export type ReviewGrade = "again" | "hard" | "good" | "easy";

export type CardTemplate = "basic" | "cloze" | "unknown";

export type MediaAsset = {
  filename: string;
  mimeType: string;
  dataUrl: string;
};

export type ImportedCard = {
  id: string;
  noteId: string;
  deckId: string;
  deckName: string;
  front: string;
  back: string;
  tags: string[];
  template: CardTemplate;
  mediaRefs: string[];
};

export type ImportedDeck = {
  id: string;
  name: string;
  cardCount: number;
};

export type ImportResult = {
  decks: ImportedDeck[];
  cards: ImportedCard[];
  media: Record<string, MediaAsset>;
};

export type ReviewState = {
  cardId: string;
  due: string;
  intervalDays: number;
  ease: number;
  reviews: number;
  lapses: number;
  lastGrade?: ReviewGrade;
};

export type Player = {
  level: number;
  xp: number;
  rank: Rank;
  title: string;
  streak: number;
  hp: number;
  mana: number;
  shadowArmy: number;
  totalReviews: number;
  correctReviews: number;
};

export type ReviewLog = {
  id: string;
  cardId: string;
  grade: ReviewGrade;
  correct: boolean;
  xp: number;
  reviewedAt: string;
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
};
