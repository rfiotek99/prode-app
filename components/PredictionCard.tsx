import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { colors } from '@/constants/colors'
import type { Match, Prediction, PredictionValue } from '@/lib/types'

interface Props {
  match: Match
  prediction: Prediction | null
  onPredict: (value: PredictionValue) => void
}

const OPTIONS: { value: PredictionValue; label: string }[] = [
  { value: '1', label: '1' },
  { value: 'X', label: 'X' },
  { value: '2', label: '2' },
]

export function PredictionCard({ match, prediction, onPredict }: Props) {
  const date = new Date(match.match_date)
  const isPast = date < new Date()

  return (
    <View style={styles.card}>
      <View style={styles.teams}>
        <Text style={styles.team} numberOfLines={1}>{match.home_team}</Text>
        <Text style={styles.vs}>vs</Text>
        <Text style={[styles.team, styles.teamRight]} numberOfLines={1}>{match.away_team}</Text>
      </View>
      <Text style={styles.date}>
        {date.toLocaleDateString('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
      </Text>

      <View style={styles.options}>
        {OPTIONS.map((opt) => {
          const selected = prediction?.value === opt.value
          return (
            <TouchableOpacity
              key={opt.value}
              style={[styles.option, selected && styles.optionSelected]}
              onPress={() => !isPast && onPredict(opt.value)}
              disabled={isPast}
            >
              <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          )
        })}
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
  teams: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  team: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  teamRight: { textAlign: 'right' },
  vs: {
    fontSize: 12,
    color: colors.textMuted,
    paddingHorizontal: 8,
  },
  date: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 14,
    textTransform: 'capitalize',
  },
  options: {
    flexDirection: 'row',
    gap: 8,
  },
  option: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
  },
  optionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textMuted,
  },
  optionTextSelected: { color: '#fff' },
})
