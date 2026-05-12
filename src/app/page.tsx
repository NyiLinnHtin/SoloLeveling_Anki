"use client";

import { motion } from "framer-motion";
import { BarChart3, Boxes, LayoutDashboard, Swords, Trophy } from "lucide-react";
import { useState } from "react";
import { AchievementsScreen } from "@/components/achievements-screen";
import { Dashboard } from "@/components/dashboard";
import { DeckManagement } from "@/components/deck-management";
import { ReviewScreen } from "@/components/review-screen";
import { StatsScreen } from "@/components/stats-screen";
import { Button } from "@/components/ui/button";

type View = "dashboard" | "dungeon" | "decks" | "stats" | "achievements";

const nav: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "dungeon", label: "Dungeon", icon: Swords },
  { id: "decks", label: "Decks", icon: Boxes },
  { id: "stats", label: "Stats", icon: BarChart3 },
  { id: "achievements", label: "Achievements", icon: Trophy },
];

export default function Home() {
  const [view, setView] = useState<View>("dashboard");

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050711] text-slate-100">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(14,165,233,0.12),transparent_36%),radial-gradient(circle_at_84%_12%,rgba(168,85,247,0.18),transparent_32%),linear-gradient(180deg,transparent,rgba(0,0,0,0.66))]" />
      <div className="absolute inset-0 hud-grid opacity-20" />
      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 rounded-lg border border-white/10 bg-black/30 p-3 backdrop-blur-xl md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3 px-2">
            <div className="grid h-11 w-11 place-items-center rounded-md border border-cyan-300/40 bg-cyan-300/10 shadow-[0_0_28px_rgba(103,232,249,0.22)]">
              <Swords className="h-5 w-5 text-cyan-200" />
            </div>
            <div>
              <p className="text-sm font-black tracking-[0.22em] text-white">SHADOW RECALL</p>
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Personal Hunter Console</p>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <Button key={item.id} variant={view === item.id ? "default" : "ghost"} size="sm" onClick={() => setView(item.id)}>
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Button>
              );
            })}
          </nav>
        </header>

        <motion.div
          key={view}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
        >
          {view === "dashboard" ? <Dashboard /> : null}
          {view === "dungeon" ? <ReviewScreen /> : null}
          {view === "decks" ? <DeckManagement /> : null}
          {view === "stats" ? <StatsScreen /> : null}
          {view === "achievements" ? <AchievementsScreen /> : null}
        </motion.div>
      </div>
    </main>
  );
}
