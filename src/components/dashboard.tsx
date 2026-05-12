"use client";

import { Flame, Shield, Swords, Zap } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { xpForLevel } from "@/lib/rpg";
import { useDueCards, useGameStore } from "@/store/game-store";

export function Dashboard() {
  const player = useGameStore((state) => state.player);
  const decks = useGameStore((state) => state.decks);
  const activeDeckId = useGameStore((state) => state.activeDeckId);
  const due = useDueCards();
  const activeDeck = decks.find((deck) => deck.id === activeDeckId);
  const xpPercent = Math.round((player.xp / xpForLevel(player.level)) * 100);
  const retention = player.totalReviews ? Math.round((player.correctReviews / player.totalReviews) * 100) : 0;

  return (
    <section className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
      <Card className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(103,232,249,0.18),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(168,85,247,0.16),transparent_30%)]" />
        <CardContent className="relative p-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.45em] text-cyan-200/70">Hunter System</p>
              <h1 className="mt-3 text-4xl font-black text-white md:text-6xl">Shadow Recall</h1>
              <p className="mt-3 max-w-2xl text-slate-300">Convert Anki recall into dungeon pressure, XP momentum, and rank ascension.</p>
            </div>
            <div className="rounded-lg border border-cyan-300/30 bg-black/30 px-5 py-4 text-center shadow-[0_0_38px_rgba(103,232,249,0.16)]">
              <p className="text-xs uppercase tracking-[0.28em] text-cyan-100/70">Rank</p>
              <p className="text-5xl font-black text-cyan-100">{player.rank}</p>
              <p className="text-sm text-slate-300">{player.title}</p>
            </div>
          </div>
          <div className="mt-8 h-3 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-blue-400 to-fuchsia-400 shadow-[0_0_24px_rgba(103,232,249,0.55)]" style={{ width: `${xpPercent}%` }} />
          </div>
          <div className="mt-3 flex justify-between text-sm text-slate-300">
            <span>Level {player.level}</span>
            <span>{player.xp}/{xpForLevel(player.level)} XP</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-white">Daily Quests</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            ["Review 30 cards", Math.min(30, due.length), 30],
            ["No fail streak", player.streak, 10],
            ["Clear dungeon", player.totalReviews % 50, 50],
            ["Defeat boss", player.correctReviews % 100, 100],
          ].map(([label, value, max]) => (
            <div key={label} className="rounded-md border border-white/10 bg-white/[0.03] p-3">
              <div className="flex justify-between text-sm"><span>{label}</span><span className="text-cyan-200">{value}/{max}</span></div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-cyan-300" style={{ width: `${(Number(value) / Number(max)) * 100}%` }} /></div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:col-span-2 xl:grid-cols-4">
        <Stat icon={Swords} label="Due Encounters" value={due.length} />
        <Stat icon={Flame} label="Combo Streak" value={player.streak} />
        <Stat icon={Shield} label="Active Deck" value={activeDeck?.name ?? "No Gate"} />
        <Stat icon={Zap} label="Retention" value={`${retention}%`} />
      </div>
    </section>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Swords; label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <div className="rounded-md border border-cyan-300/25 bg-cyan-300/10 p-3"><Icon className="h-5 w-5 text-cyan-200" /></div>
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">{label}</p>
          <p className="mt-1 truncate text-xl font-bold text-white">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
