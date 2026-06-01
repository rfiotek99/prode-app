import { View, Text, StyleSheet } from 'react-native'
import { colors } from '@/constants/colors'
import type { RankingEntry } from '@/lib/types'

interface Props {
  entry: RankingEntry
  rank: number
  isCurrentUser: boolean
}

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

export function RankingRow({ entry, rank, isCurrentUser }: Props) {
  return (
    <View style={[styles.row, isCurrentUser && styles.rowHighlight]}>
      <Text style={styles.rank}>{MEDALS[rank] ?? rank}</Text>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{entry.username?.[0]?.toUpperCase() ?? '?'}</Text>
      </View>
      <Text style={styles.username} numberOfLines={1}>{entry.username}</Text>
      <View style={styles.right}>
        <Text style={styles.points}>{entry.total_points} pts</Text>
        <Text style={styles.sub}>{entry.correct_predictions}/{entry.total_predictions}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    gap: 10,
  },
  rowHighlight: {
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  rank: {
    width: 28,
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontWeight: 'bold' },
  username: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
  },
  right: { alignItems: 'flex-end' },
  points: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.primary,
  },
  sub: {
    fontSize: 11,
    color: colors.textMuted,
  },
})
