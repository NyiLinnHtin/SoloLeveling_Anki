import AdmZip from "adm-zip";
import initSqlJs from "sql.js";
import type { Database } from "sql.js";
import path from "node:path";
import type { ImportedCard, ImportedDeck, ImportResult, MediaAsset } from "./types";

type NoteRow = {
  id: number;
  flds: string;
  tags: string;
  mid: number;
};

type CardRow = {
  id: number;
  nid: number;
  did: number;
  ord: number;
};

type DeckMap = Record<string, { name: string }>;

type ModelMap = Record<
  string,
  {
    name: string;
    flds: { name: string }[];
    tmpls?: { name: string; qfmt: string; afmt: string }[];
  }
>;

const mediaPattern = /\[sound:([^\]]+)\]|<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
const clozePattern = /\{\{c\d+::(.*?)(?:::[^}]+)?\}\}/gi;

export async function parseApkg(buffer: Buffer): Promise<ImportResult> {
  const zip = new AdmZip(buffer);
  const collection = zip.getEntry("collection.anki2") ?? zip.getEntry("collection.anki21");
  if (!collection) {
    throw new Error("No Anki collection database found in this .apkg file.");
  }

  const SQL = await initSqlJs({
    locateFile: (file) => path.join(process.cwd(), "node_modules", "sql.js", "dist", file),
  });
  const db = new SQL.Database(collection.getData());
  const collectionMeta = firstRow<{ decks: string; models: string }>(db, "select decks, models from col limit 1");
  const decks = JSON.parse(collectionMeta?.decks ?? "{}") as DeckMap;
  const models = JSON.parse(collectionMeta?.models ?? "{}") as ModelMap;
  const notes = rows<NoteRow>(db, "select id, flds, tags, mid from notes");
  const cards = rows<CardRow>(db, "select id, nid, did, ord from cards");
  const notesById = new Map(notes.map((note) => [note.id, note]));
  const media = extractMedia(zip);

  const importedCards: ImportedCard[] = cards.flatMap((card) => {
    const note = notesById.get(card.nid);
    if (!note) return [];
    const model = models[String(note.mid)];
    const fields = splitFields(note.flds);
    const rendered = renderCard(fields, model, card.ord);
    const deckName = decks[String(card.did)]?.name ?? "Imported Gate";
    const refs = collectMediaRefs(`${rendered.front} ${rendered.back}`);

    return [
      {
        id: String(card.id),
        noteId: String(note.id),
        deckId: String(card.did),
        deckName,
        front: rendered.front,
        back: rendered.back,
        tags: note.tags.trim().split(/\s+/).filter(Boolean),
        template: model?.name?.toLowerCase().includes("cloze") ? "cloze" : "basic",
        mediaRefs: refs,
      },
    ];
  });

  const deckCounts = new Map<string, ImportedDeck>();
  for (const card of importedCards) {
    const current = deckCounts.get(card.deckId) ?? { id: card.deckId, name: card.deckName, cardCount: 0 };
    current.cardCount += 1;
    deckCounts.set(card.deckId, current);
  }

  db.close();
  return { decks: [...deckCounts.values()], cards: importedCards, media };
}

function rows<T>(db: Database, query: string): T[] {
  const result = db.exec(query)[0];
  if (!result) return [];
  return result.values.map((value) => Object.fromEntries(result.columns.map((column, index) => [column, value[index]])) as T);
}

function firstRow<T>(db: Database, query: string): T | undefined {
  return rows<T>(db, query)[0];
}

function splitFields(flds: string) {
  return flds.split("\u001f");
}

function renderCard(fields: string[], model: ModelMap[string] | undefined, ord: number) {
  const fieldNames = model?.flds?.map((field) => field.name) ?? ["Front", "Back"];
  const fieldMap = Object.fromEntries(fieldNames.map((name, index) => [name, fields[index] ?? ""]));
  const template = model?.tmpls?.[ord];

  if (model?.name?.toLowerCase().includes("cloze")) {
    const text = fields[0] ?? "";
    const front = text.replace(clozePattern, "[...]");
    const back = text.replace(clozePattern, "$1");
    return { front, back };
  }

  const fallback = { front: fields[0] ?? "", back: fields.slice(1).join("<hr />") };
  if (!template) return fallback;

  return {
    front: applyTemplate(template.qfmt, fieldMap) || fallback.front,
    back: applyTemplate(template.afmt, fieldMap) || fallback.back,
  };
}

function applyTemplate(template: string, fields: Record<string, string>) {
  return template
    .replace(/\{\{FrontSide\}\}/g, fields.Front ?? "")
    .replace(/\{\{type:[^}]+\}\}/g, "")
    .replace(/\{\{#([^}]+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, key: string, body: string) => (fields[key] ? body : ""))
    .replace(/\{\{\^([^}]+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, key: string, body: string) => (fields[key] ? "" : body))
    .replace(/\{\{([^}]+)\}\}/g, (_, rawKey: string) => fields[rawKey.replace(/^text:/, "").trim()] ?? "");
}

function collectMediaRefs(html: string) {
  const refs = new Set<string>();
  for (const match of html.matchAll(mediaPattern)) refs.add(match[1] ?? match[2]);
  return [...refs].filter(Boolean);
}

function extractMedia(zip: AdmZip) {
  const mediaEntry = zip.getEntry("media");
  if (!mediaEntry) return {};
  const mapping = JSON.parse(mediaEntry.getData().toString("utf8")) as Record<string, string>;
  const assets: Record<string, MediaAsset> = {};

  for (const [index, filename] of Object.entries(mapping)) {
    const entry = zip.getEntry(index);
    if (!entry) continue;
    const mimeType = mimeFor(filename);
    assets[filename] = {
      filename,
      mimeType,
      dataUrl: `data:${mimeType};base64,${entry.getData().toString("base64")}`,
    };
  }

  return assets;
}

function mimeFor(filename: string) {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".mp3")) return "audio/mpeg";
  if (lower.endsWith(".ogg")) return "audio/ogg";
  if (lower.endsWith(".wav")) return "audio/wav";
  return "application/octet-stream";
}
