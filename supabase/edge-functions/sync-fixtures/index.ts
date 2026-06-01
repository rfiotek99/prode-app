// Supabase Edge Function — run on a cron (e.g. every 2 hours)
// Fetches upcoming matches and updates results for in-play/finished matches.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const FOOTBALL_API_KEY = Deno.env.get('FOOTBALL_API_KEY')!
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

async function footballFetch(path: string) {
  const res = await fetch(`https://api.football-data.org/v4${path}`, {
    headers: { 'X-Auth-Token': FOOTBALL_API_KEY },
  })
  if (!res.ok) throw new Error(`Football API ${res.status}: ${path}`)
  return res.json()
}

function deriveResult(homeScore: number, awayScore: number): '1' | 'X' | '2' {
  if (homeScore > awayScore) return '1'
  if (homeScore < awayScore) return '2'
  return 'X'
}

Deno.serve(async () => {
  try {
    const { data: tournaments } = await supabase
      .from('tournaments')
      .select('id, code')
      .eq('active', true)

    for (const tournament of tournaments ?? []) {
      const { matches } = await footballFetch(`/competitions/${tournament.code}/matches?status=SCHEDULED,IN_PLAY,FINISHED&limit=50`)

      for (const match of matches) {
        const homeScore = match.score?.fullTime?.home ?? null
        const awayScore = match.score?.fullTime?.away ?? null
        const status = match.status
        const result = status === 'FINISHED' && homeScore !== null && awayScore !== null
          ? deriveResult(homeScore, awayScore)
          : null

        await supabase.from('matches').upsert({
          external_id: match.id,
          tournament_id: tournament.id,
          home_team: match.homeTeam.shortName ?? match.homeTeam.name,
          away_team: match.awayTeam.shortName ?? match.awayTeam.name,
          home_logo: match.homeTeam.crest ?? null,
          away_logo: match.awayTeam.crest ?? null,
          match_date: match.utcDate,
          matchday: match.matchday ?? 0,
          status,
          home_score: homeScore,
          away_score: awayScore,
          result,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'external_id' })
      }
    }

    return new Response(JSON.stringify({ ok: true }), { status: 200 })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 })
  }
})
