import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native'
import { colors } from '@/constants/colors'
import type { Tournament } from '@/lib/types'

interface Props {
  tournaments: Tournament[]
  selected: Tournament | null
  onSelect: (t: Tournament) => void
}

export function TournamentPicker({ tournaments, selected, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {tournaments.map((t) => (
        <TouchableOpacity
          key={t.id}
          style={[styles.chip, selected?.id === t.id && styles.chipSelected]}
          onPress={() => onSelect(t)}
        >
          <Text style={[styles.chipText, selected?.id === t.id && styles.chipTextSelected]}>
            {t.name}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textMuted,
  },
  chipTextSelected: { color: '#fff' },
})
