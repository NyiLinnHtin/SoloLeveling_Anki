"use client";

import { useMutation } from "@tanstack/react-query";
import { UploadCloud } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { ImportResult } from "@/lib/types";
import { useGameStore } from "@/store/game-store";

export function ImportPanel() {
  const importDeck = useGameStore((state) => state.importDeck);
  const mutation = useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/import", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Import failed");
      return data as ImportResult;
    },
    onSuccess: importDeck,
  });

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-200/70">Gate Intake</p>
            <h2 className="mt-2 text-xl font-semibold text-white">Import Anki Deck</h2>
          </div>
          <UploadCloud className="h-7 w-7 text-cyan-200" />
        </div>
      </CardHeader>
      <CardContent>
        <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-cyan-300/35 bg-cyan-300/5 p-6 text-center transition hover:bg-cyan-300/10">
          <UploadCloud className="h-10 w-10 text-cyan-200" />
          <span className="text-sm text-slate-300">Drop a real `.apkg` gate here or select one from disk.</span>
          <input
            type="file"
            accept=".apkg"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) mutation.mutate(file);
            }}
          />
          <span className="inline-flex h-9 items-center justify-center rounded-md bg-cyan-300 px-3 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(103,232,249,0.28)]">
            Select APKG
          </span>
        </label>
        {mutation.isPending ? <p className="mt-4 text-sm text-cyan-100">Extracting cards, decks, notes, and media...</p> : null}
        {mutation.isError ? <p className="mt-4 text-sm text-rose-200">{mutation.error.message}</p> : null}
        {mutation.isSuccess ? <p className="mt-4 text-sm text-emerald-200">Gate opened. Cards are ready for dungeon review.</p> : null}
      </CardContent>
    </Card>
  );
}
