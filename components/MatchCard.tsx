import { View, Text, StyleSheet } from 'react-native'
import { colors } from '@/constants/colors'
import type { Match } from '@/lib/types'

interface Props {
  match: Match
}

export function MatchCard({ match }: Props) {
  const date = new Date(match.match_date)
  const dateStr = date.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' })
  const timeStr = date.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })

  return (
    <View style={styles.card}>
      <Text style={styles.meta}>Fecha {match.matchday} · {dateStr} {timeStr}</Text>
      <View style={styles.row}>
        <Text style={styles.team} numberOfLines={1}>{match.home_team}</Text>
        <View style={styles.scorebox}>
          {match.status === 'FINISHED' ? (
            <Text style={styles.score}>{match.home_score} - {match.away_score}</Text>
          ) : (
            <Text style={styles.vs}>VS</Text>
          )}
        </View>
        <Text style={[styles.team, styles.teamRight]} numberOfLines={1}>{match.away_team}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  meta: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 10,
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  team: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  teamRight: { textAlign: 'right' },
  scorebox: {
    paddingHorizontal: 12,
  },
  score: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  vs: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '600',
  },
})
