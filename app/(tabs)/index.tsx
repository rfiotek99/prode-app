import { useEffect, useState } from 'react'
import {
  View, Text, FlatList, StyleSheet,
  ActivityIndicator, TouchableOpacity,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '@/lib/supabase'
import { MatchCard } from '@/components/MatchCard'
import { TournamentPicker } from '@/components/TournamentPicker'
import { colors } from '@/constants/colors'
import type { Match, Tournament } from '@/lib/types'

export default function FixtureScreen() {
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null)
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTournaments()
  }, [])

  useEffect(() => {
    if (selectedTournament) loadMatches(selectedTournament.id)
  }, [selectedTournament])

  async function loadTournaments() {
    const { data } = await supabase
      .from('tournaments')
      .select('*')
      .eq('active', true)
      .order('name')
    if (data?.length) {
      setTournaments(data)
      setSelectedTournament(data[0])
    }
    setLoading(false)
  }

  async function loadMatches(tournamentId: string) {
    setLoading(true)
    const { data } = await supabase
      .from('matches')
      .select('*')
      .eq('tournament_id', tournamentId)
      .neq('status', 'FINISHED')
      .order('match_date')
      .limit(20)
    setMatches(data ?? [])
    setLoading(false)
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Fixture</Text>

      {tournaments.length > 0 && (
        <TournamentPicker
          tournaments={tournaments}
          selected={selectedTournament}
          onSelect={setSelectedTournament}
        />
      )}

      {loading ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : matches.length === 0 ? (
        <Text style={styles.empty}>No hay partidos próximos</Text>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => <MatchCard match={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    padding: 20,
    paddingBottom: 8,
  },
  list: { paddingHorizontal: 16, paddingBottom: 16 },
  loader: { marginTop: 40 },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: 40 },
})
