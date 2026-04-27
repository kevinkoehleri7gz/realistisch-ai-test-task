import axios from 'axios'

const CLEARBIT_API_KEY = process.env.CLEARBIT_API_KEY!
const MATTERMOST_WEBHOOK_URL = process.env.MATTERMOST_WEBHOOK_URL!

interface Lead {
    email: string
    name: string
    score: number
    source: string
    campaign_id?: string
    created_at: string // ISO 8601 UTC string from Supabase
}

interface ClearbitPerson {
    name?: { fullName?: string }
    linkedin?: { handle?: string }
    employment?: { name?: string }
}

interface ClearbitResponse {
    person?: ClearbitPerson
    company?: { name?: string; domain?: string }
}

export interface EnrichedLead extends Lead {
    company?: string
    linkedin_url?: string
    lead_age_days: number
    is_priority: boolean
    enriched_at: string
}

// Module-level cache: avoids redundant Clearbit calls for the same email
// within a single batch invocation.
const enrichmentCache = new Map<string, ClearbitResponse>()

async function fetchClearbit(email: string): Promise<ClearbitResponse> {
    const key = email.toLowerCase()
    if (enrichmentCache.has(key)) {
        return enrichmentCache.get(key)!
    }
    const { data } = await axios.get<ClearbitResponse>(
        `https://person.clearbit.com/v2/combined/find?email=${encodeURIComponent(email)}`,
        { headers: { Authorization: `Bearer ${CLEARBIT_API_KEY}` }, timeout: 8000 },
    )
    enrichmentCache.set(key, data)
    return data
}

function computeLeadAgeDays(createdAt: string): number {
    const now = new Date()
    const created = new Date(createdAt)

    // Strip time component so we count whole calendar days
    now.setHours(0, 0, 0, 0)
    created.setHours(0, 0, 0, 0)

    return Math.round((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))
}

async function enrichOne(lead: Lead): Promise<EnrichedLead> {
    let clearbit: ClearbitResponse = {}
    try {
        clearbit = await fetchClearbit(lead.email)
    } catch (err: any) {
        if (err.response?.status !== 404) throw err
        // 404 = no Clearbit record; proceed with what we have
    }

    const leadAgeDays = computeLeadAgeDays(lead.created_at)

    return {
        ...lead,
        company: clearbit.company?.name,
        linkedin_url: clearbit.person?.linkedin?.handle
            ? `https://linkedin.com/in/${clearbit.person.linkedin.handle}`
            : undefined,
        lead_age_days: leadAgeDays,
        is_priority: lead.score >= 80,
        enriched_at: new Date().toISOString(),
    }
}

export async function enrichLeads(leads: Lead[]): Promise<EnrichedLead[]> {
    return Promise.all(leads.map(enrichOne))
}

export async function notifyMattermost(lead: EnrichedLead): Promise<void> {
    const text =
        `:tada: **New lead enriched** — \`${lead.email}\`` +
        ` (score: ${lead.score}, priority: ${lead.is_priority})\n` +
        `Company: ${lead.company ?? 'unknown'} · Campaign: ${lead.campaign_id ?? 'n/a'} · Age: ${lead.lead_age_days}d`

    await axios.post(MATTERMOST_WEBHOOK_URL, { text })
}
