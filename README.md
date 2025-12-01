## Super Admin Portal (Next.js)

This Next.js app provides a Super Admin dashboard for the Zippy backend. It ships with Mantine, Tailwind CSS, React Query, Axios, and Zustand to power authentication, user management, and transaction monitoring.

### Stack

- Next.js 14 (App Router)
- Mantine UI + Tailwind utility styling
- React Query for data fetching/caching
- Axios with request/response interceptors
- Zustand (persisted) for auth session state
- Lucide icons

### Getting started

```bash
cd super-admin-portal
yarn install
```

Create `.env.local` with your backend origin:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

Then run the development server:

```bash
yarn dev
```

Sign in with a Super Admin credential to access `/dashboard`. The layout exposes:

- **Users** — paginate `/users`, update roles, delete accounts.
- **Transactions** — paginate `/transactions/admin/all` with filters and history.

### Notes

- Axios interceptor attaches the stored JWT and clears credentials on 401/403 responses.
- Mantine Notifications surface successes/errors for mutations.
- Pagination defaults to 20 items; adjust `PAGE_SIZE` constants in the relevant pages if needed.
