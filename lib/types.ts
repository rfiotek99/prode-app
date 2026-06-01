export type PredictionValue = '1' | 'X' | '2'

export interface Tournament {
  id: string
  name: string
  code: string
  logo_url: string | null
  active: boolean
}

export interface Match {
  id: string
  tournament_id: string
  external_id: number
  home_team: string
  away_team: string
  home_logo: string | null
  away_logo: string | null
  match_date: string
  matchday: number
  status: 'SCHEDULED' | 'IN_PLAY' | 'FINISHED' | 'POSTPONED'
  home_score: number | null
  away_score: number | null
  result: PredictionValue | null
}

export interface Prediction {
  id: string
  user_id: string
  match_id: string
  value: PredictionValue
  points: number | null
  created_at: string
}

export interface RankingEntry {
  user_id: string
  username: string
  avatar_url: string | null
  total_points: number
  correct_predictions: number
  total_predictions: number
  rank: number
}
