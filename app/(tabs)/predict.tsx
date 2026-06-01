import { useEffect, useState } from 'react'
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'
import { PredictionCard } from '@/components/PredictionCard'
import { colors } from '@/constants/colors'
import type { Match, Prediction } from '@/lib/types'

export default function PredictScreen() {
  const session = useAuthStore((s) => s.session)
  const [matches, setMatches] = useState<Match[]>([])
  const [predictions, setPredictions] = useState<Record<string, Prediction>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)

    const { data: matchData } = await supabase
      .from('matches')
      .select('*')
      .eq('status', 'SCHEDULED')
      .order('match_date')
      .limit(30)

    const matchIds = matchData?.map((m) => m.id) ?? []

    const { data: predData } = await supabase
      .from('predictions')
      .select('*')
      .eq('user_id', session?.user.id)
      .in('match_id', matchIds)

    const predMap: Record<string, Prediction> = {}
    predData?.forEach((p) => { predMap[p.match_id] = p })

    setMatches(matchData ?? [])
    setPredictions(predMap)
    setLoading(false)
  }

  async function handlePredict(matchId: string, value: '1' | 'X' | '2') {
    const existing = predictions[matchId]
    if (existing) {
      await supabase
        .from('predictions')
        .update({ value })
        .eq('id', existing.id)
    } else {
      await supabase
        .from('predictions')
        .insert({ match_id: matchId, user_id: session?.user.id, value })
    }
    setPredictions((prev) => ({
      ...prev,
      [matchId]: { ...existing, match_id: matchId, value } as Prediction,
    }))
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Mis Prodes</Text>
      {loading ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : matches.length === 0 ? (
        <Text style={styles.empty}>No hay partidos para predecir</Text>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => (
            <PredictionCard
              match={item}
              prediction={predictions[item.id] ?? null}
              onPredict={(v) => handlePredict(item.id, v)}
            />
          )}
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
