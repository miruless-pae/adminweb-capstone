# VIBR Admin Web

Dashboard admin VIBR — Next.js 15 (App Router) + TypeScript + Tailwind + TanStack Query.
Consume endpoint `/admin/*` dari backend `vibr-api`.

## Setup

```powershell
npm install
cp .env.example .env.local
# edit .env.local, pastikan API_BASE_URL menunjuk ke vibr-api yang jalan
npm run dev
```

Default jalan di port **3200** (vibr-api di 3100). Buka http://localhost:3200.

Login admin pertama (hasil `npm run seed` di vibr-api): `admin@vibr.app` / `AdminPass123`.

## Struktur folder

```
src/
├── app/
│   ├── (auth)/login/            # Admin login page
│   └── (admin)/                 # Semua route protected
│       ├── layout.tsx           # Sidebar + topbar
│       ├── dashboard/
│       ├── users/[id]
│       ├── brands/[id]
│       ├── posts/[id]
│       ├── social-accounts/
│       ├── ai-jobs/
│       ├── comments/[id]
│       ├── analytics/
│       ├── activity-logs/
│       └── settings/
│           ├── ai-models/       # CRUD lengkap
│           ├── platform-apis/
│           ├── content-policy/
│           ├── notifications/
│           ├── system/
│           ├── billing/
│           └── access-control/
├── components/
│   ├── layout/   Sidebar, TopBar, DrawerModal
│   ├── admin/    StatCard, DataTable, Badge, PageHeader
│   └── ui/       shadcn primitives (Button, Input, Card, dsb)
├── lib/
│   ├── api/      fetch wrapper + per-resource clients
│   ├── auth/     session cookie + JWT decode + server-side guard
│   └── schemas/  Zod schemas (mirror DTO backend)
├── hooks/        React Query hooks
├── types/        Enums + interfaces (mirror src/common/enums.ts backend)
└── middleware.ts Redirect ke /login kalau bukan admin
```

## Pattern penting

**Panggil endpoint admin:**
```tsx
import { useQuery } from '@tanstack/react-query';
import { aiModels } from '@/lib/api/admin/ai-models';

const { data, isLoading } = useQuery({
  queryKey: ['ai-models'],
  queryFn: () => aiModels.list(),
});
```

**Mutasi (create/update/delete):**
```tsx
const create = useMutation({
  mutationFn: aiModels.create,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ai-models'] }),
});
```

**Form validation** pakai Zod schema yang mirror DTO backend di `src/lib/schemas/*`.

## Mapping ke Figma

File Figma: `udkAOrFPgW1A2MTokUvqFa` → page "Admin Panel" (`415:924`).
Map lengkap ada di frame "Admin — System Map" (`524:1129`) di canvas Figma.
Setiap route di `src/app/(admin)/*` punya padanan Figma screen.

## Deployment

Build production: `npm run build` → `npm start`. Pastikan env production:
- `API_BASE_URL` = URL backend production (misal `https://api.vibr.app/api`)
- `NEXT_PUBLIC_API_URL` = sama (atau proxy path)

## Scope

Admin = **monitoring + platform settings**, bukan CRUD data user. User create brand/post
sendiri lewat aplikasi utama. Admin cuma observe + moderate (suspend/delete/retry) +
configure platform (AI models, API keys, content policy, feature flags, system).
