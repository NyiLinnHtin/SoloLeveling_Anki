"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useGameStore } from "@/store/game-store";

export function StatsScreen() {
  const logs = useGameStore((state) => state.logs);
  const cards = useGameStore((state) => state.cards);
  const reviews = useGameStore((state) => state.reviews);
  const retention = logs.length ? Math.round((logs.filter((log) => log.correct).length / logs.length) * 100) : 0;
  const xpByDay = groupByDay(logs, "xp");
  const reviewsByDay = groupByDay(logs, "count");
  const mastered = cards.filter((card) => (reviews[card.id]?.intervalDays ?? 0) >= 21).length;

  return (
    <section className="grid gap-5 xl:grid-cols-2">
      <Card>
        <CardHeader><h2 className="text-xl font-semibold text-white">XP History</h2></CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={xpByDay}>
              <defs><linearGradient id="xp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#67e8f9" stopOpacity={0.8}/><stop offset="95%" stopColor="#67e8f9" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="day" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ background: "#07111f", border: "1px solid rgba(103,232,249,0.25)", borderRadius: 8 }} />
              <Area type="monotone" dataKey="value" stroke="#67e8f9" fill="url(#xp)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><h2 className="text-xl font-semibold text-white">Daily Reviews</h2></CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reviewsByDay}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="day" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ background: "#07111f", border: "1px solid rgba(103,232,249,0.25)", borderRadius: 8 }} />
              <Bar dataKey="value" fill="#a78bfa" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><h2 className="text-xl font-semibold text-white">Mastery Matrix</h2></CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            <Metric label="Retention" value={`${retention}%`} />
            <Metric label="Mastered" value={mastered} />
            <Metric label="Reviews" value={logs.length} />
          </div>
          <div className="mt-5 grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1">
            {Array.from({ length: 84 }).map((_, index) => {
              const intensity = Math.min(1, (logs[index % Math.max(logs.length, 1)]?.xp ?? 0) / 24);
              return <div key={index} className="aspect-square rounded-[3px] bg-cyan-300/10" style={{ opacity: 0.18 + intensity * 0.82 }} />;
            })}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><h2 className="text-xl font-semibold text-white">Retention Brief</h2></CardHeader>
        <CardContent>
          <p className="text-5xl font-black text-cyan-100">{retention}%</p>
          <p className="mt-3 text-slate-300">Grades are stored locally with due dates, interval, ease, lapses, and XP output. This gives you real spaced repetition behavior without waiting for Phase 3 sync.</p>
        </CardContent>
      </Card>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4"><p className="text-xs uppercase tracking-[0.22em] text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-white">{value}</p></div>;
}

function groupByDay(logs: ReturnType<typeof useGameStore.getState>["logs"], mode: "xp" | "count") {
  const map = new Map<string, number>();
  for (const log of logs) {
    const day = new Date(log.reviewedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    map.set(day, (map.get(day) ?? 0) + (mode === "xp" ? log.xp : 1));
  }
  return [...map.entries()].reverse().slice(-14).map(([day, value]) => ({ day, value }));
}
