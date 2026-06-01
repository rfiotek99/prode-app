import { useEffect, useState } from 'react'
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'
import { RankingRow } from '@/components/RankingRow'
import { colors } from '@/constants/colors'
import type { RankingEntry } from '@/lib/types'

export default function RankingScreen() {
  const session = useAuthStore((s) => s.session)
  const [ranking, setRanking] = useState<RankingEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRanking()
  }, [])

  async function loadRanking() {
    const { data } = await supabase
      .from('ranking_view')
      .select('*')
      .order('total_points', { ascending: false })
      .limit(100)
    setRanking(data ?? [])
    setLoading(false)
  }

  const myUserId = session?.user.id

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Ranking Global</Text>
      {loading ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={ranking}
          keyExtractor={(r) => r.user_id}
          renderItem={({ item, index }) => (
            <RankingRow
              entry={item}
              rank={index + 1}
              isCurrentUser={item.user_id === myUserId}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.empty}>Aún no hay predicciones</Text>
          }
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
