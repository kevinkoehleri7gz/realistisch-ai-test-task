# realistisch.ai — Engineering Take-Home

## Scenario

We run a lead pipeline that ingests new leads from Meta Ads via webhook, enriches them with firmographic data, writes them to our Supabase `leads` table, and sends an ops notification to Mattermost. This repo contains a simplified but representative slice of that pipeline.

## Files

| Path | What it is |
|------|------------|
| `workflows/lead-enrichment.json` | Exported n8n workflow — the orchestration layer |
| `db/schema.sql` | Supabase migration that creates the `leads` table |
| `services/enrich.ts` | TypeScript enrichment service called by the n8n workflow |

## Your Task

Read all of it. Find what's broken or fragile for a production use-case. Fix it.

Document each issue you find in a `BUGS.md` file you create in the root of the repo. For each issue:

- Which file and where (line / node name)
- What the bug is and why it matters in production
- What the correct fix is

## Ground Rules

**You do not need to run this code.** Reason about it from reading.

**We expect you to use Claude Code / Codex / Cursor / your AI tool of choice.** That's the job. We care about whether you catch what the AI misses or gets wrong — not whether you solved it unassisted.

**Time target:** 15–30 min. Hard cap: 45 min. Submission deadline: 48 hours from receipt.

## Deliverables

1. Push your changes (including `BUGS.md`) to a branch and open a PR against this repo — or push to a fork and share the link.
2. A 60-second Loom recording showing one moment where your AI tool gave a suggestion you disagreed with or corrected, and why.
3. Reply to the email you received with: PR link · Loom link · one-line note on how long it actually took.

Questions? Reply to the email.
