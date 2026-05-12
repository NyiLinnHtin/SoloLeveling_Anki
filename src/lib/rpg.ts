import type { Player, Rank, ReviewGrade, ReviewLog } from "./types";

export const rankOrder: Rank[] = ["E", "D", "C", "B", "A", "S", "National Level"];

export const initialPlayer: Player = {
  level: 1,
  xp: 0,
  rank: "E",
  title: "Awakened Hunter",
  streak: 0,
  hp: 100,
  mana: 70,
  shadowArmy: 0,
  totalReviews: 0,
  correctReviews: 0,
};

export function xpForLevel(level: number) {
  return 120 + (level - 1) * 35;
}

export function rankForLevel(level: number): Rank {
  if (level >= 70) return "National Level";
  if (level >= 50) return "S";
  if (level >= 35) return "A";
  if (level >= 24) return "B";
  if (level >= 14) return "C";
  if (level >= 7) return "D";
  return "E";
}

export function titleForRank(rank: Rank) {
  const titles: Record<Rank, string> = {
    E: "Awakened Hunter",
    D: "Gate Runner",
    C: "Dungeon Striker",
    B: "Elite Raider",
    A: "Shadow Commander",
    S: "Monarch Candidate",
    "National Level": "Shadow Monarch",
  };
  return titles[rank];
}

export function xpForGrade(grade: ReviewGrade, combo: number) {
  const base = { again: 3, hard: 8, good: 14, easy: 20 }[grade];
  const multiplier = 1 + Math.min(combo, 25) * 0.03;
  return Math.round(base * multiplier);
}

export function applyReviewToPlayer(player: Player, grade: ReviewGrade, combo: number): { player: Player; xp: number; leveled: boolean } {
  const correct = grade !== "again";
  const gained = xpForGrade(grade, combo);
  let level = player.level;
  let xp = player.xp + gained;
  let leveled = false;

  while (xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level += 1;
    leveled = true;
  }

  const rank = rankForLevel(level);
  return {
    xp: gained,
    leveled,
    player: {
      ...player,
      level,
      xp,
      rank,
      title: titleForRank(rank),
      streak: correct ? player.streak + 1 : 0,
      hp: Math.max(0, Math.min(100, player.hp + (correct ? 2 : -14))),
      mana: Math.max(0, Math.min(100, player.mana + (grade === "easy" ? 5 : correct ? 2 : -5))),
      shadowArmy: leveled ? player.shadowArmy + 1 : player.shadowArmy,
      totalReviews: player.totalReviews + 1,
      correctReviews: player.correctReviews + (correct ? 1 : 0),
    },
  };
}

export function getAchievements(player: Player, logs: ReviewLog[]) {
  const noDeathRun = logs.slice(-20).length >= 20 && logs.slice(-20).every((log) => log.correct);
  return [
    {
      id: "shadow-monarch",
      title: "Shadow Monarch",
      description: "Reach National Level rank.",
      unlocked: player.rank === "National Level",
    },
    {
      id: "thousand-reviews",
      title: "1000 Reviews",
      description: "Complete 1000 card encounters.",
      unlocked: player.totalReviews >= 1000,
    },
    {
      id: "thirty-day",
      title: "30 Day Streak",
      description: "Hold the line for 30 study days.",
      unlocked: player.streak >= 30,
    },
    {
      id: "no-death",
      title: "No Death Run",
      description: "Clear 20 cards without a failed recall.",
      unlocked: noDeathRun,
    },
  ];
}
