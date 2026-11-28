# Prompt log: keeping the database awake (Issue #59)

Branch: `feature/keep-alive`. Written Nov 27, 2026, after the demo. Not in the original plan.

## Prompt 1 (me)

> Neither of the domains seems to be working right now, not even the original domain and the new domain, for some reason. What's happening?

## What Claude Code found

- Both addresses (strongsuit.cards and the vercel.app one) were up, so the problem wasn't Vercel or the new domain.
- The Supabase database's address didn't exist anymore. Claude Code checked with Google's DNS, Cloudflare's, and Supabase's own, and all three said the address was missing. The test project was the same.
- That's what Supabase does when it **pauses a free project** after about a week with no activity. Nobody had used the app since mid-November.
- Vercel's logs showed every visit failing with `fetch failed` when it tried to reach Supabase. Before showing a page, the app asks Supabase who's signed in, so each page waited for that to fail and then showed the signed-out version. That's why everything was so slow, and why logging in couldn't work.
- The fix was mine to do: press **Restore project** in the Supabase dashboard for both projects.

## Prompt 2 (me)

> It worked. It was just super slow for whatever reason. I don't know why it took such a long time.

Claude Code checked again and told me it wasn't fixed yet. The pages loaded, but Vercel's logs from that minute still showed every visit failing to reach the database. I restored both projects in Supabase after that.

## Prompt 3 (me, answering Claude Code's question about stopping it happening again)

> Yes, add keep-alive

## What Claude Code built

- **Opened Issue #59** and made the branch from main.
- **`app/api/keep-alive/route.ts`:** an address that runs one tiny read on the database: how many cards can a signed-out visitor see? Row-level security makes the answer always 0, so no one's data is read or returned. Supabase counts the read as activity.
- **`vercel.json`:** a Vercel Cron Job that calls that address once a day at 15:00 UTC. Vercel's free plan allows daily jobs.
- **Only Vercel can call it.** Vercel sends a secret, `CRON_SECRET`, with each scheduled call, and anyone without it gets "Unauthorized". Until I add the secret in Vercel, nobody can call it at all, the daily job included. That's the pattern from Vercel's own docs.
- **`lib/keep-alive.ts`:** the secret check as a plain function, with 3 tests (`lib/keep-alive.test.ts`).
- **Docs:** a README section on how to switch it on, a line in `.env.example` saying the secret belongs only in Vercel, and a Plan vs. Reality row.

## How it was checked

- The same read, run against my real database once it was restored, came back with status 200 and a count of 0.
- With a throwaway test secret on the local dev server:
  - no secret: 401
  - wrong secret: 401
  - right secret: 200 `{"ok":true}`
  - The home page still loaded.
- Type check, lint, and all 68 no-database tests passed.

## What went wrong / caught along the way

- **My "It worked" was too early.** The pages loaded, but the database was still down. Claude Code checked the logs instead of taking it at face value.
- **Claude Code's first database check looked for the wrong setting name** (`ANON_KEY` instead of `PUBLISHABLE_KEY`). It didn't change the result, because the address itself didn't exist, but it was corrected.
- **It tried to hide the project's ID in its output and the hiding didn't work.** That ID is already public in the app (the browser uses it), so nothing secret was shown.
- **Not tested yet:** the real daily run on Vercel. That needs the PR merged and `CRON_SECRET` added. After that, the run shows under Vercel → Settings → Cron Jobs.
- **It only keeps the live database awake.** The test project can still pause, so I need to restore it before running `npm test` after a quiet stretch.
