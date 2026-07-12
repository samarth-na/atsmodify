# overhaul plan — Lovable-inspired redesign + multi-resume LaTeX/PDF generation

## Stack additions

| pkg | why |
|-----|-----|
| `ai` | Vercel AI SDK core (streamText, generateObject) |
| `@ai-sdk/openai-compatible` | provider wrapper for NVIDIA build API |
| Tectonic binary | `cargo install tectonic` — single-binary Rust LaTeX engine, auto-pulls packages, needs no TeX Live |

## Env vars (`.env`)

```
NVIDIA_API_KEY=
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
NVIDIA_MODEL=nvidia/llama-3.1-nemotron-70b-instruct
```

## New / modified files

```
CREATE:
  src/lib/ai.ts                      ← NVIDIA provider singleton
  src/lib/latex.ts                   ← compileLatex(): tex → pdf via Tectonic
  src/lib/resume-queries.ts           ← listResumes, getResume, createResume, updateLatex, deleteResume, duplicateResume, getUserBaseData
  src/app/api/chat/route.ts           ← POST /api/chat — streamText via NVIDIA, persist LaTeX on finish
  src/app/api/resumes/[id]/pdf/route.ts ← GET — compile LaTeX → return PDF bytes (cached)
  src/components/app-topbar.tsx      ← h-16 sticky topbar, route-aware breadcrumb + actions slot
  src/components/resume-builder.tsx  ← two-pane builder: chat thread + composer left, PDF preview right
  src/components/resume-preview.tsx  ← PDF embed wrapper with compile states
  src/components/chat-message.tsx    ← AI confirmation card (rounded-lg, icon+title+body+bookmark)
  src/components/suggestion-chips.tsx ← pill-outline chip row
  src/components/composer.tsx        ← radius-xl textarea + icon toolbar + emerald send
  src/app/(app)/resumes/page.tsx     ← real gallery (4-col grid)
  src/app/(app)/resumes/new/page.tsx ← create flow
  src/app/(app)/resumes/[id]/page.tsx ← builder shell
  src/app/(app)/resumes/actions.ts   ← "use server" CRUD + saveLatex
  src/app/(app)/settings/page.tsx    ← two-column settings + sub-pages

MODIFY:
  src/db/schema.ts                   ← add resume table
  src/app/globals.css                ← emerald accent, Lovable radius, --font-display token
  src/app/(app)/layout.tsx           ← shared shell (SidebarProvider + AppTopbar + {children})
  src/app/(app)/page.tsx             ← dashboard hero + stats + mini-grid
  src/app/(app)/data/page.tsx        ← strip per-page providers (now handled by shell)
  src/components/app-sidebar.tsx     ← route-aware nav, live resume list from DB, real footer
  package.json                       ← add ai + @ai-sdk/openai-compatible
  .env                               ← NVIDIA vars
```

## Phase 1 — Theme (`src/app/globals.css`)

### Emerald accent
Replace `--primary` / `--primary-foreground` / `--ring` / `--sidebar-primary` / `--sidebar-ring`:

```
--primary: var(--color-emerald-600);
--primary-foreground: var(--color-white);
--ring: var(--color-emerald-500);
--sidebar-primary: var(--color-emerald-600);
--sidebar-primary-foreground: var(--color-white);
--sidebar-ring: var(--color-emerald-500);
```

Dark mode: invert — `--primary: var(--color-emerald-500)`, `--primary-foreground: var(--color-neutral-900)`.

### Lovable radius scale
Replace the calc chain with explicit px values:

| token | value |
|-------|-------|
| `--radius-sm` | 8px |
| `--radius-md` | 12px |
| `--radius-lg` | 16px |
| `--radius-xl` | 20px |
| `--radius-2xl` | 24px |
| `--radius-3xl` | 28px |
| `--radius-full` | 999px |
| `--radius` (base) | 16px (unused by calc, just for compat) |

### Fonts
Add: `--font-display: "Georgia", "Tiempos Text", serif`

Keep existing Inter sans + Geist Mono.

### Spacing / borders / shadows (already close)
No structural changes needed. Use Tailwind v4 defaults (`--spacing-*`). Add a semantic shadow token for the Lovable subtle/medium levels if desired (optional — Tailwind's `shadow-sm`/`shadow-md` work).

## Phase 2 — Schema + migration (`src/db/schema.ts`)

New `resume` table — independent documents (LaTeX = single source of truth, PDF compiled on demand):

```ts
export const resume = sqliteTable("resume", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  targetTitle: text("target_title"),
  targetCompany: text("target_company"),
  jobDescription: text("job_description"),
  latex: text("latex"),               // generated LaTeX source
  status: text("status").default("draft").notNull(), // draft | generating | ready | error
  createdAt: integer("created_at").notNull().default(sql`(strftime('%s','now') * 1000)`),
  updatedAt: integer("updated_at").notNull().default(sql`(strftime('%s','now') * 1000)`).$onUpdate(() => Date.now()),
});

export const resumeRelations = relations(resume, ({ one }) => ({
  user: one(user, { fields: [resume.userId], references: [user.id] }),
}));
```

Add relations to `user` (hasMany resumes).

Index: `idx_resume_user_id` on `userId`.
Relation on `user`: `resumes: many(resume)`.

### `src/lib/resume-queries.ts`
- `listResumes(userId)` → `db.select().from(resume).where(eq(resume.userId, userId)).orderBy(desc(resume.updatedAt))`
- `getResume(id, userId)` — single row
- `createResume({userId, name, targetTitle?, targetCompany?, jobDescription?})` → insert, return id
- `updateLatex(id, latex, status)` → set latex, updatedAt
- `deleteResume(id, userId)`
- `duplicateResume(id, userId)` — deep-copy row with new id, "(copy)" name suffix
- `getUserBaseData(userId)` → assemble { profile: user(select: summary, location, phone, name, email), experiences, education, projects, skills, headlines } → used as AI context

Migration: `bunx drizzle-kit generate && bunx drizzle-kit push`.

## Phase 3 — Shared app shell

### `src/app/(app)/layout.tsx`
Server component (keeps `page` prop for per-page data):
```tsx
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession(/*...*/);
  if (!session) redirect("/auth/login");
  const resumes = await listResumes(session.user.id);

  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar userName={session.user.name} userImage={session.user.image} resumes={resumes} />
        <SidebarInset>
          <AppTopbar />
          <main className="flex-1 p-10">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
```

### `src/components/app-topbar.tsx`
Client. Reads `usePathname()` → maps to title ("Dashboard", "Resumes", "Profile Data", "Settings", "Resume Builder"). Renders:
- Left: section title (or breadcrumb for builder: `Resumes / {name}`)
- Right: `<slot />` for page-specific actions + ghost icon buttons (refresh, share, more)
- Sticky `h-16 border-b bg-background` top-0 z-10

### `src/components/app-sidebar.tsx` — rework

**Workspace switcher** (top):
- Logo/initial badge + "atsmodify" name + "get that jawwb" subtitle + chevronDown

**Search** (⌘K input, icon prefix, rounded-md, h-8)

**Nav groups** with eyebrow labels:

```
BUILD
  Discover (Compass)    → /
  Resumes (Briefcase)   → /resumes
  Jobs (Hash)           → /jobs

DATA
  Profile data (BarChart3) → /data

SETTINGS
  Customize (SlidersHorizontal) → /settings
```

**RESUMES** group (dynamic, from DB prop):
- Each resume: colored dot (cycling through preset emerald/amber/purple/blue) + name
- Click → `/resumes/{id}`
- Active highlighting via pathname
- "+ New resume" (Plus icon, muted) → `/resumes/new`

**Footer** (border-t):
- Avatar (user initial) + name + green Online dot
- Settings gear ghost button (right)
- Sign out (docked to bottom, available via popover)

Remove hardcoded mock teams/data. Derive `activeNav` from `usePathname()` instead of prop.

### Pages that drop their own wrappers
- `src/app/(app)/page.tsx`
- `src/app/(app)/data/page.tsx`

Both lose `<TooltipProvider><SidebarProvider><AppSidebar...>`. Children now render directly inside `SidebarInset`.

## Phase 4 — Dashboard home (`src/app/(app)/page.tsx`)

```
┌─────────────────────────────────────────┐
│  Build resumes that get interviews.     │ ← serif display, italic accent word
│                                         │
│  ┌─────┐ ┌─────┐ ┌─────┐               │ ← stat cards
│  │ 3   │ │ 12  │ │ 2   │               │    (resumes / edits / jobs)
│  │ res │ │ edi │ │ job │               │
│  └─────┘ └─────┘ └─────┘               │
│                                         │
│  [ New resume (emerald pill) ]          │
│                                         │
│  Recent resumes ───────────────────     │
│  ┌──────┐ ┌──────┐ ┌──────┐            │ ← mini-card grid
│  │thumb │ │thumb │ │thumb │            │    (first 3, rest "View all")
│  │ title│ │ title│ │ title│            │
│  └──────┘ └──────┘ └──────┘            │
└─────────────────────────────────────────┘
```

- No comma-separated lists — each stat is a neat rounded-md card with value + label
- "Recent resumes" empty state: "No resumes yet. Create one →"

## Phase 5 — `/resumes` gallery (`src/app/(app)/resumes/page.tsx`)

Client component (or server with client interactivity).

**Header row:**
- Left: title "Resumes"
- Right: segmented control `["My resumes" | "Templates"]` (pill container, active pill fill) + inline search input (icon prefix, rounded-md, placeholder "Find resume…")

**Card grid** (4-col, ~24px gap both axes):
- Each card: rounded-xl thumbnail area (~1.9:1 aspect, placeholder gradient or mini-rendered preview) + 2-line meta below (name bold + relative timestamp muted)
- No card borders / background — separation purely from grid gap
- Subtle hover: barely-there elevation (`shadow-sm`) and brightness shift
- Empty state: large icon + "No resumes yet" + "Create your first" emerald pill

**Skeleton state**: 4× solid rounded rect placeholder blocks + 2 shorter bars each.

## Phase 6 — `/resumes/new` create flow

Server component with server action.

Centered card (max-w-2xl, bordered rounded-lg):
- Label+description paired fields:
  - **Resume name** (bold label + "Internal label" muted desc → input)
  - **Target title** (label + "Job title you're applying for" → input)
  - **Target company** (label + "Company name" → input)
  - **Job description** (label + "Paste the job posting here" → textarea, char counter "17/2000 characters")
- Bottom: "Build resume" emerald primary pill → server action `createResume(formData)` → 301 `/resumes/{newId}`.

## Phase 7 — `/resumes/[id]` two-pane builder

```
┌─────────────────────────────────────────────────────┐
│  Topbar: ← Resumes / Software Engineer          ▷ ⚙︎ │
├─────────────────────┬───────────────────────────────┤
│  Chat (45%)         │  Preview (55%)                │
│                     │                               │
│  ┌─────────────────┐│  ┌─────────────────────────┐  │
│  │ AI updated your  ││  │  [PDF embedded /iframe] │  │
│  │ Experience +     ││  │                         │  │
│  │ added metrics    ││  │                         │  │
│  │ [Details] [▽]    ││  │                         │  │
│  └─────────────────┘│  │                         │  │
│                     │  │                         │  │
│  [Suggest: Add      │  │                         │  │
│   metrics | Shorten │  │                         │  │
│   | Match JD |      │  │  Toolbar: ↻ ⇉ ... ▷ 📄 │  │
│   Stronger verbs]   │  └─────────────────────────┘  │
│                     │                               │
│  ┌─────────────────┐│                               │
│  │ Prompt area here ││                               │
│  │ [Attach +] [send]││                               │
│  └─────────────────┘│                               │
└─────────────────────┴───────────────────────────────┘
```

### Left panel (AI chat)
*Chat thread*: scrollable area. Messages:
- User messages: simple bordered rounded-md text bubble
- Assistant messages:
  - **AI confirmation cards** (rounded-lg, bordered, small header row with icon + "AI updated your Experience section" + bookmark, body description, action row: "View diff" + "Apply" or "Reject")
  - **Streaming LaTeX** rendered as a code block (monospace, `--code` bg) — shows tokens live as they arrive
- *Suggestion chips*: row of pills (rounded-full, outline only, no fill) — "Add metrics", "Shorten to one page", "Match job description", "Strengthen bullet points", "Add projects". Each chip appends text to the composer.

*Composer* (bottom-anchored, sticky):
- radius-xl bordered container
- Multi-row textarea (auto-grow, placeholder "What would you like to improve?")
- Icon toolbar row below textarea: attach `+` button (upload JD), model selector dropdown (compact), mic icon, circular emerald send button (with arrow, disabled while streaming)

### Right panel (preview)
- Bordered frame (1px, rounded top corners where it meets toolbar)
- **PDF viewer**: `<embed src="/api/resumes/[id]/pdf" type="application/pdf" class="w-full h-full" />` or iframe
- **States**:
  - No PDF yet: centered "Preview will appear here once you generate your resume" placeholder
  - Compiling: "Compiling LaTeX…" skeleton with subtle pulse animation
  - Error: "Compilation error" with retry button
  - Ready: embedded PDF
- **Toolbar** (top of preview, thin row):
  - Ghost icon buttons: ↻ recompile, ⇉ history, download PDF, share, more (⋯)
  - Segmented control: "Preview / Edit" (toggle between PDF and raw LaTeX source code display)

### `src/components/resume-builder.tsx`
Client component, receives resume (props from server fetch), owns:
- `messages` state (chat thread)
- `latex` state (current LaTeX source, updated from stream chunks)
- `previewKey` (triggers PDF refresh after compile)
- On send: append user message → POST `/api/chat` (SSE) → read stream chunks → update chat thread + accumulate LaTeX → on stream finish: `updateLatex` server action → set `previewKey += 1` to trigger recompile + reload PDF embed
- Suggestion chip click: append text to current composer value

## Phase 8 — AI + PDF backend

### `src/lib/ai.ts`
```ts
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

export const nvidia = createOpenAICompatible({
  baseURL: process.env.NVIDIA_BASE_URL ?? "https://integrate.api.nvidia.com/v1",
  name: "nvidia",
  headers: { Authorization: `Bearer ${process.env.NVIDIA_API_KEY}` },
});

export const model = process.env.NVIDIA_MODEL ?? "nvidia/llama-3.1-nemotron-70b-instruct";
```

### `src/app/api/chat/route.ts` (POST)

Accepts `{ resumeId, messages, resumeContext }` where `resumeContext` = { name, targetTitle, targetCompany, jobDescription } + `userBaseData` (experiences, education, projects, skills, headlines, summary).

System prompt:

```
You are a professional resume writer. Your job is to generate LaTeX for a resume
using the moderncv or custom document class.

CONTEXT:
- User profile data: {summary, experiences[], education[], projects[], skills[], headlines[]}
- Target job: {title, company}
- Job description: {jobDescription}

INSTRUCTIONS:
- Generate a complete, compilable LaTeX document.
- Tailor content to the target job and job description.
- Use metrics where applicable.
- Keep to 1 page unless specified otherwise.
- Output ONLY valid LaTeX in your response, no markdown wrapping.
```

Uses `streamText({ model: nvidia(model), system, messages })` → returns streaming SSE response (Vercel AI SDK `toDataStreamResponse()` or manual streaming).

On `onFinish({ fullText })`: calls `updateLatex(resumeId, fullText, "ready")` via a "use server" action imported and invoked server-side.

### `src/app/api/resumes/[id]/pdf/route.ts` (GET)

1. Fetch resume from DB (`getResume(id, userId)`)
2. If no latex → 404
3. Check `/tmp/resume-{hash}` for cached PDF (hash = md5(latex))
4. Cache miss → `compileLatex(latex)` → store bytes in `/tmp/resume-{hash}/main.pdf`
5. Return `Response(pdfBytes, { contentType: "application/pdf", headers: { "Cache-Control": "public, max-age=3600" } })`
6. Accept `?recompile=1` → skip cache check, force recompile

### `src/lib/latex.ts`
```ts
import { execSync } from "child_process";
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { createHash } from "crypto";

export function compileLatex(tex: string): Uint8Array {
  const hash = createHash("md5").update(tex).digest("hex");
  const cacheDir = join(tmpdir(), `resume-${hash}`);
  const pdfPath = join(cacheDir, "main.pdf");

  if (existsSync(pdfPath)) return readFileSync(pdfPath);

  const dir = mkdtempSync(join(tmpdir(), `tectonic-`));
  writeFileSync(join(dir, "main.tex"), tex);
  execSync(`tectonic -X compile main.tex`, { cwd: dir, stdio: "pipe" });

  const pdf = readFileSync(join(dir, "main.pdf"));
  // Copy to cache
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(pdfPath, pdf);
  return pdf;
}
```

### `src/app/(app)/resumes/actions.ts`
```
"use server"
createResume(formData) → { id }
updateLatex(resumeId, latex, status) → void
deleteResume(resumeId) → void
duplicateResume(resumeId) → { id }
```

All guard with session check (`auth.api.getSession`). Server components fetch session directly; client actions call server auth helpers.

## Phase 9 — `/settings` two-column

### Layout
`src/app/(app)/settings/layout.tsx` (client or server):
```
<div class="flex gap-0">
  <aside class="w-[320px] shrink-0 border-r">
    <Nav items: Account / Preferences / Export / Danger Zone />
  </aside>
  <section class="flex-1 max-w-[960px] p-10">
    {children}
  </section>
</div>
```

Sub-pages (or sections within `page.tsx`):
- `/settings/account` — name, email, summary, phone, location (update user table)
- `/settings/preferences` — default model, default LaTeX template, theme toggle (stub)
- `/settings/export` — download all resumes as .zip (stub)
- `/settings/account` danger zone — delete account (stub)

### Settings card pattern (every section)
```
<hgroup>
  <h3>Section heading</h3>        ← above the card, not inside
  <p>Section description</p>
</hgroup>

<div class="rounded-lg border">   ← grouped card
  <div class="flex items-center justify-between px-4 py-3">
    <div>
      <label class="font-medium">Setting name</label>
      <p class="text-sm text-muted-foreground">Description</p>
    </div>
    <control />                    ← input/toggle/button
  </div>
  <Separator />
  <div class="flex ..."> ... same row pattern ... </div>
</div>
```

No hairline borders on the outer card; internal rows divided by `<Separator />`.

## Phase 10 — Verify

```sh
cargo install tectonic                        # if not present
bun install
bunx drizzle-kit generate && bunx drizzle-kit push
bun run lint                                   # biome check
bun run build                                  # next build
bun dev                                        # manual smoke:
  # 1. /auth/login → sign up/in
  # 2. /data → enter profile, experiences, education, projects, skills
  # 3. /resumes/new → fill fields, paste JD → submit
  # 4. /resumes/{id} → chat + stream LaTeX + PDF renders
  # 5. /resumes → gallery shows the resume
  # 6. /settings → nav and card pattern
```

---

## Guardrails

- Every API route and server action checks session via `auth.api.getSession(headers)`.
- Server components check session in layout; redirect to `/auth/login` if absent.
- `compileLatex` runs synchronously via `execSync` with a timeout (60s). Errors caught → status = "error", message shown in UI with retry.
- No files deleted from cache — `/tmp/resume-*` accumulates. On production, add a periodic cleanup or TTL.
- PDF route sets `Cache-Control: public, max-age=3600` to avoid repeated compiles.
- Env vars committed to `.env` with placeholder values (no real secrets). Production secrets go through platform env.
- Tectonic install step required before PDF compilation works; streaming chat works without it (preview shows placeholder).
