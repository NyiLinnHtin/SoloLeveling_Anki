"use client";

import { Crown, Lock, Medal } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getAchievements } from "@/lib/rpg";
import { useGameStore } from "@/store/game-store";

export function AchievementsScreen() {
  const player = useGameStore((state) => state.player);
  const logs = useGameStore((state) => state.logs);
  const achievements = getAchievements(player, logs);

  return (
    <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {achievements.map((achievement) => (
        <Card key={achievement.id} className={achievement.unlocked ? "border-cyan-300/40 bg-cyan-300/10" : ""}>
          <CardHeader>
            <div className="flex items-center justify-between">
              {achievement.unlocked ? <Crown className="h-7 w-7 text-cyan-200" /> : <Lock className="h-7 w-7 text-slate-500" />}
              <Medal className="h-5 w-5 text-fuchsia-200" />
            </div>
          </CardHeader>
          <CardContent>
            <h2 className="text-xl font-black text-white">{achievement.title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">{achievement.description}</p>
            <p className="mt-5 text-xs uppercase tracking-[0.28em] text-cyan-100/70">{achievement.unlocked ? "Unlocked" : "Sealed"}</p>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
