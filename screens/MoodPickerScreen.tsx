import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View
} from 'react-native'
import { insforge } from '../lib/insforge'
import type { RootStackParamList } from '../App'

type Props = NativeStackScreenProps<RootStackParamList, 'MoodPicker'>

type MoodRow = {
  id: string
  name: string
  emoji: string
}

const moodOrder = ['Chill', 'Hype', 'Romantic', 'Solo', 'Social']

export default function MoodPickerScreen({ navigation }: Props) {
  const [moods, setMoods] = useState<MoodRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadMoods = useCallback(async () => {
    setError(null)

    try {
      const { data: moods } = await insforge.from('moods').select('*')

      const rows = ((moods ?? []) as MoodRow[]).sort((a, b) => {
        return moodOrder.indexOf(a.name) - moodOrder.indexOf(b.name)
      })

      setMoods(rows)
    } catch (error) {
      setMoods([])
      setError(error instanceof Error ? error.message : 'Could not load moods.')
    }
  }, [])

  useEffect(() => {
    loadMoods().finally(() => setLoading(false))
  }, [loadMoods])

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <Text style={styles.title}>How are you feeling tonight?</Text>

        {loading ? (
          <View style={styles.state}>
            <ActivityIndicator color="#7F77DD" />
          </View>
        ) : error ? (
          <View style={styles.state}>
            <Text style={styles.errorTitle}>Unable to load moods</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          <FlatList
            data={moods}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <MoodCard
                mood={item}
                onPress={() => navigation.navigate('EventFeed', { mood: item.name })}
              />
            )}
          />
        )}
      </View>
    </SafeAreaView>
  )
}

function MoodCard({ mood, onPress }: { mood: MoodRow; onPress: () => void }) {
  const scale = useRef(new Animated.Value(1)).current

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      friction: 7,
      tension: 140,
      useNativeDriver: true
    }).start()
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${mood.name} mood`}
      onPress={onPress}
      onPressIn={() => animateTo(0.97)}
      onPressOut={() => animateTo(1)}
    >
      <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
        <Text style={styles.emoji}>{mood.emoji}</Text>
        <Text style={styles.moodName}>{mood.name}</Text>
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0D0D0D'
  },
  screen: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 34
  },
  title: {
    color: '#F7F4FF',
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 38,
    marginBottom: 28
  },
  list: {
    gap: 16,
    paddingBottom: 32
  },
  card: {
    minHeight: 132,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(127, 119, 221, 0.72)',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 20,
    paddingVertical: 22,
    shadowColor: '#7F77DD',
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4
  },
  emoji: {
    fontSize: 48,
    lineHeight: 58,
    marginBottom: 10
  },
  moodName: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800'
  },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18
  },
  errorTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center'
  },
  errorText: {
    color: '#B7B2CF',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    textAlign: 'center'
  }
})
