"use client";

import { AnimatePresence, motion } from "framer-motion";
import { HeartPulse, Skull, Sparkles, Volume2 } from "lucide-react";
import { useMemo, useState } from "react";
import { MediaHtml } from "@/components/media-html";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ReviewGrade } from "@/lib/types";
import { useDueCards, useGameStore } from "@/store/game-store";

const gradeLabels: Record<ReviewGrade, string> = {
  again: "Again",
  hard: "Hard",
  good: "Good",
  easy: "Easy",
};

export function ReviewScreen() {
  const due = useDueCards();
  const media = useGameStore((state) => state.media);
  const player = useGameStore((state) => state.player);
  const combo = useGameStore((state) => state.combo);
  const lastXp = useGameStore((state) => state.lastXp);
  const answerCard = useGameStore((state) => state.answerCard);
  const restoreHp = useGameStore((state) => state.restoreHp);
  const [revealed, setRevealed] = useState(false);
  const [pulse, setPulse] = useState<ReviewGrade | null>(null);
  const card = useMemo(() => due[0], [due]);

  function grade(gradeValue: ReviewGrade) {
    if (!card) return;
    setPulse(gradeValue);
    answerCard(card.id, gradeValue);
    setRevealed(false);
    window.setTimeout(() => setPulse(null), 650);
  }

  if (!card) {
    return (
      <Card className="min-h-[520px]">
        <CardContent className="flex min-h-[520px] flex-col items-center justify-center text-center">
          <Sparkles className="h-12 w-12 text-cyan-200" />
          <h2 className="mt-5 text-3xl font-black text-white">Dungeon Cleared</h2>
          <p className="mt-3 max-w-md text-slate-300">No due cards in the active gate. Restore HP, import another deck, or return when the gate reopens.</p>
          <Button className="mt-6" onClick={restoreHp}>Recover at Base</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <section className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <Card className="relative min-h-[560px] overflow-hidden">
        <div className="absolute inset-0 hud-grid opacity-25" />
        <AnimatePresence>
          {pulse ? (
            <motion.div
              className={`absolute inset-0 ${pulse === "again" ? "bg-rose-500/20" : "bg-cyan-300/15"}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          ) : null}
        </AnimatePresence>
        <CardContent className="relative flex min-h-[560px] flex-col p-5 md:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-cyan-200/70">Dungeon Encounter</p>
              <h2 className="mt-2 text-2xl font-black text-white">{card.deckName}</h2>
            </div>
            <div className="rounded-md border border-fuchsia-300/30 bg-fuchsia-400/10 px-3 py-2 text-sm text-fuchsia-100">Combo x{combo}</div>
          </div>

          <div className="my-6 grid gap-3 md:grid-cols-2">
            <Bar label="HP" value={player.hp} color="from-rose-500 to-orange-300" />
            <Bar label="Mana" value={player.mana} color="from-cyan-300 to-blue-500" />
          </div>

          <div className="grid flex-1 gap-5 lg:grid-cols-[0.7fr_1.3fr]">
            <motion.div
              className="flex min-h-56 items-center justify-center rounded-lg border border-rose-300/20 bg-[radial-gradient(circle,rgba(244,63,94,0.18),transparent_58%)]"
              animate={{ scale: pulse === "again" ? [1, 1.04, 1] : 1, x: pulse === "again" ? [0, -8, 8, 0] : 0 }}
            >
              <Skull className="h-28 w-28 text-rose-200/80 drop-shadow-[0_0_28px_rgba(251,113,133,0.45)]" />
            </motion.div>
            <div className="rounded-lg border border-cyan-300/20 bg-black/35 p-5">
              <p className="mb-4 text-xs uppercase tracking-[0.3em] text-slate-500">Recall Target</p>
              <MediaHtml html={card.front} media={media} />
              {revealed ? (
                <motion.div className="mt-6 border-t border-white/10 pt-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                  <p className="mb-4 text-xs uppercase tracking-[0.3em] text-cyan-200/70">Answer Core</p>
                  <MediaHtml html={card.back} media={media} />
                </motion.div>
              ) : null}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-400"><Volume2 className="h-4 w-4" /> Subtle imported audio renders inline when present.</div>
            {!revealed ? (
              <Button size="lg" onClick={() => setRevealed(true)}>Reveal Answer</Button>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(Object.keys(gradeLabels) as ReviewGrade[]).map((key) => (
                  <Button key={key} variant={key === "again" ? "danger" : key === "easy" ? "default" : "outline"} onClick={() => grade(key)}>
                    {gradeLabels[key]}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-5">
          <div className="rounded-lg border border-cyan-300/20 bg-cyan-300/10 p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-cyan-100/70">Last Extraction</p>
            <p className="mt-2 text-4xl font-black text-white">+{lastXp}</p>
            <p className="text-sm text-slate-300">XP gained</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
            <HeartPulse className="h-6 w-6 text-rose-200" />
            <p className="mt-3 text-sm text-slate-300">Wrong answers reduce HP and reset combo. Correct chains raise XP through a multiplier.</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Queue</p>
            <p className="mt-2 text-3xl font-bold text-white">{due.length}</p>
            <p className="text-sm text-slate-300">due encounters remaining</p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function Bar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs uppercase tracking-[0.2em] text-slate-400"><span>{label}</span><span>{value}%</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className={`h-full bg-gradient-to-r ${color}`} style={{ width: `${value}%` }} /></div>
    </div>
  );
}
