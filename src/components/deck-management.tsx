"use client";

import { Database, Layers } from "lucide-react";
import { ImportPanel } from "@/components/import-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useGameStore } from "@/store/game-store";

export function DeckManagement() {
  const decks = useGameStore((state) => state.decks);
  const cards = useGameStore((state) => state.cards);
  const reviews = useGameStore((state) => state.reviews);
  const activeDeckId = useGameStore((state) => state.activeDeckId);
  const setActiveDeck = useGameStore((state) => state.setActiveDeck);

  return (
    <section className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
      <ImportPanel />
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Deck Gates</h2>
            <Database className="h-5 w-5 text-cyan-200" />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {decks.length === 0 ? (
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-6 text-slate-300">No imported gates yet.</div>
          ) : decks.map((deck) => {
            const deckCards = cards.filter((card) => card.deckId === deck.id);
            const reviewed = deckCards.filter((card) => (reviews[card.id]?.reviews ?? 0) > 0).length;
            return (
              <button
                key={deck.id}
                className={`w-full rounded-lg border p-4 text-left transition ${activeDeckId === deck.id ? "border-cyan-300/60 bg-cyan-300/10" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"}`}
                onClick={() => setActiveDeck(deck.id)}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{deck.name}</p>
                    <p className="mt-1 text-sm text-slate-400">{deck.cardCount} cards · {reviewed} studied</p>
                  </div>
                  <Layers className="h-5 w-5 shrink-0 text-cyan-200" />
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full bg-gradient-to-r from-cyan-300 to-fuchsia-400" style={{ width: `${deckCards.length ? (reviewed / deckCards.length) * 100 : 0}%` }} />
                </div>
              </button>
            );
          })}
          {decks.length ? <Button variant="outline" onClick={() => setActiveDeck(decks[0].id)}>Focus First Gate</Button> : null}
        </CardContent>
      </Card>
    </section>
  );
}
