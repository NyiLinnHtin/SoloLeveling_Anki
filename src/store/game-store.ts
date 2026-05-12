"use client";

import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ImportResult, ImportedCard, ImportedDeck, MediaAsset, Player, ReviewGrade, ReviewLog, ReviewState } from "@/lib/types";
import { applyReviewToPlayer, initialPlayer } from "@/lib/rpg";
import { initialReviewState, isDue, scheduleReview } from "@/lib/srs";

type GameState = {
  decks: ImportedDeck[];
  cards: ImportedCard[];
  media: Record<string, MediaAsset>;
  reviews: Record<string, ReviewState>;
  player: Player;
  logs: ReviewLog[];
  activeDeckId?: string;
  combo: number;
  lastXp: number;
  leveled: boolean;
  importDeck: (result: ImportResult) => void;
  setActiveDeck: (deckId: string) => void;
  answerCard: (cardId: string, grade: ReviewGrade) => void;
  restoreHp: () => void;
};

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      decks: [],
      cards: [],
      media: {},
      reviews: {},
      player: initialPlayer,
      logs: [],
      combo: 0,
      lastXp: 0,
      leveled: false,
      importDeck: (result) => {
        const existingIds = new Set(get().cards.map((card) => card.id));
        const newCards = result.cards.filter((card) => !existingIds.has(card.id));
        const reviewEntries = Object.fromEntries(newCards.map((card) => [card.id, initialReviewState(card.id)]));
        set((state) => ({
          decks: mergeDecks(state.decks, result.decks),
          cards: [...state.cards, ...newCards],
          media: { ...state.media, ...result.media },
          reviews: { ...state.reviews, ...reviewEntries },
          activeDeckId: state.activeDeckId ?? result.decks[0]?.id,
        }));
      },
      setActiveDeck: (deckId) => set({ activeDeckId: deckId }),
      answerCard: (cardId, grade) => {
        const state = get();
        const combo = grade === "again" ? 0 : state.combo + 1;
        const review = scheduleReview(state.reviews[cardId] ?? initialReviewState(cardId), grade);
        const playerResult = applyReviewToPlayer(state.player, grade, combo);
        const log: ReviewLog = {
          id: crypto.randomUUID(),
          cardId,
          grade,
          correct: grade !== "again",
          xp: playerResult.xp,
          reviewedAt: new Date().toISOString(),
        };
        set({
          reviews: { ...state.reviews, [cardId]: review },
          player: playerResult.player,
          logs: [log, ...state.logs].slice(0, 2000),
          combo,
          lastXp: playerResult.xp,
          leveled: playerResult.leveled,
        });
      },
      restoreHp: () => set((state) => ({ player: { ...state.player, hp: 100, mana: 100 } })),
    }),
    {
      name: "shadow-recall-game",
      partialize: (state) => ({
        decks: state.decks,
        cards: state.cards,
        media: state.media,
        reviews: state.reviews,
        player: state.player,
        logs: state.logs,
        activeDeckId: state.activeDeckId,
      }),
    },
  ),
);

export function useDueCards() {
  const cards = useGameStore((state) => state.cards);
  const reviews = useGameStore((state) => state.reviews);
  const activeDeckId = useGameStore((state) => state.activeDeckId);

  return useMemo(
    () =>
      cards.filter(
        (card) =>
          (!activeDeckId || card.deckId === activeDeckId) &&
          isDue(reviews[card.id] ?? initialReviewState(card.id)),
      ),
    [activeDeckId, cards, reviews],
  );
}

function mergeDecks(existing: ImportedDeck[], incoming: ImportedDeck[]) {
  const map = new Map(existing.map((deck) => [deck.id, deck]));
  for (const deck of incoming) map.set(deck.id, deck);
  return [...map.values()];
}
