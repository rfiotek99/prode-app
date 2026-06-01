const BASE_URL = 'https://api.football-data.org/v4'
const API_KEY = process.env.EXPO_PUBLIC_FOOTBALL_API_KEY!

async function apiFetch(path: string) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'X-Auth-Token': API_KEY },
  })
  if (!res.ok) throw new Error(`Football API error: ${res.status}`)
  return res.json()
}

export async function getCompetitions() {
  return apiFetch('/competitions')
}

export async function getMatches(competitionCode: string, matchday?: number) {
  const query = matchday ? `?matchday=${matchday}` : ''
  return apiFetch(`/competitions/${competitionCode}/matches${query}`)
}

export async function getStandings(competitionCode: string) {
  return apiFetch(`/competitions/${competitionCode}/standings`)
}

export async function getMatch(matchId: number) {
  return apiFetch(`/matches/${matchId}`)
}
