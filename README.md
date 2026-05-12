# Shadow Recall

Solo Leveling-inspired Anki flashcard RPG. Import `.apkg` decks, parse the real Anki collection database, review cards through a dungeon UI, and progress through XP, ranks, streaks, HP, mana, and achievements.

## Stack

- Next.js App Router, React, TypeScript, Tailwind CSS
- Framer Motion, Zustand, TanStack Query, Recharts, Lucide icons
- shadcn-style local UI primitives
- `adm-zip` plus `sql.js` for real `.apkg` extraction and SQLite parsing

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Project Structure

```text
src/app/api/import/route.ts   APKG upload endpoint
src/lib/apkg.ts               ZIP, SQLite, notes, cards, decks, media parser
src/lib/srs.ts                Anki-inspired scheduling engine
src/lib/rpg.ts                XP, rank, title, achievement rules
src/store/game-store.ts       Persisted local game/review state
src/components/*              Dashboard, dungeon, deck, stats, achievements UI
```

## Data Model

Current MVP persists client-side via Zustand local storage. The schema is intentionally close to a future SQLite/PostgreSQL backend:

```sql
players(id, level, xp, rank, title, streak, hp, mana, shadow_army, total_reviews, correct_reviews)
decks(id, name, card_count, imported_at)
cards(id, note_id, deck_id, front_html, back_html, tags, template, media_refs)
review_states(card_id, due_at, interval_days, ease, reviews, lapses, last_grade)
review_logs(id, card_id, grade, correct, xp, reviewed_at)
media_assets(filename, mime_type, data_url_or_path)
achievements(id, player_id, unlocked_at)
```

## MVP Scope

Implemented:

- Real `.apkg` upload endpoint
- Extracts `collection.anki2` / `collection.anki21`
- Parses decks, cards, notes, tags, basic templates, cloze text, images, and audio
- Four-button review system: Again, Hard, Good, Easy
- Due dates, intervals, ease, lapses, review count
- XP, level, rank, HP/mana, combo, streak, shadow army count
- Dashboard, dungeon review, deck management, stats, achievements

Next phases:

- Boss gates and dungeon enemy variants
- Quest reward inventory and richer achievement unlock animations
- Backend persistence, auth, sync, guilds, rankings, Beeminder integration
- PWA/offline queue and optional Japanese immersion tools
