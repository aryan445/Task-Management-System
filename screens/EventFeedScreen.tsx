import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { useCallback, useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View
} from 'react-native'
import type { RootStackParamList } from '../App'
import { insforge } from '../lib/insforge'

type Props = NativeStackScreenProps<RootStackParamList, 'EventFeed'>

type EventRow = {
  id: string
  title?: string | null
  location?: string | null
  date?: string | null
  mood_tags?: string[] | null
}

export default function EventFeedScreen({ navigation, route }: Props) {
  const { mood } = route.params
  const [events, setEvents] = useState<EventRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadEvents = useCallback(async () => {
    setError(null)

    try {
      const { data: events } = await insforge
        .from('events')
        .select('*')
        .contains('mood_tags', [mood])
        .order('date', { ascending: true })

      setEvents((events ?? []) as EventRow[])
    } catch (error) {
      setEvents([])
      setError(error instanceof Error ? error.message : 'Could not load events.')
    }
  }, [mood])

  useEffect(() => {
    loadEvents().finally(() => setLoading(false))
  }, [loadEvents])

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to mood picker"
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
          >
            <Text style={styles.backArrow}>‹</Text>
          </Pressable>
          <Text style={styles.title}>{mood} vibes tonight</Text>
        </View>

        {loading ? (
          <View style={styles.state}>
            <ActivityIndicator color="#7F77DD" />
          </View>
        ) : error ? (
          <View style={styles.state}>
            <Text style={styles.stateText}>{error}</Text>
          </View>
        ) : (
          <FlatList
            data={events}
            keyExtractor={(item) => item.id}
            contentContainerStyle={events.length ? styles.list : styles.emptyList}
            ListEmptyComponent={
              <View style={styles.state}>
                <Text style={styles.stateText}>No events for this mood yet. Check back soon.</Text>
              </View>
            }
            renderItem={({ item }) => <EventCard event={item} />}
          />
        )}
      </View>
    </SafeAreaView>
  )
}

function EventCard({ event }: { event: EventRow }) {
  return (
    <View style={styles.card}>
      <Text style={styles.eventTitle}>{event.title ?? 'Untitled event'}</Text>
      {event.location ? <Text style={styles.location}>{event.location}</Text> : null}
      {event.date ? <Text style={styles.date}>{formatEventDate(event.date)}</Text> : null}
      {event.mood_tags?.length ? (
        <View style={styles.pillRow}>
          {event.mood_tags.map((tag) => (
            <View key={tag} style={styles.pill}>
              <Text style={styles.pillText}>{tag}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  )
}

function formatEventDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(date)
  const dayMonth = new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short'
  }).format(date)
  const time = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).format(date)

  return `${weekday}, ${dayMonth} · ${time}`
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0D0D0D'
  },
  screen: {
    flex: 1,
    paddingHorizontal: 22
  },
  header: {
    paddingTop: 24,
    paddingBottom: 18
  },
  backButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(127, 119, 221, 0.62)',
    backgroundColor: '#1A1A1A',
    marginBottom: 18
  },
  backButtonPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.97 }]
  },
  backArrow: {
    color: '#FFFFFF',
    fontSize: 34,
    lineHeight: 36,
    marginTop: -2
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 36
  },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18
  },
  stateText: {
    color: '#B7B2CF',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center'
  },
  list: {
    gap: 14,
    paddingBottom: 32
  },
  emptyList: {
    flexGrow: 1
  },
  card: {
    borderRadius: 16,
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: 'rgba(127, 119, 221, 0.28)',
    padding: 18
  },
  eventTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800'
  },
  location: {
    color: '#A7A7A7',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 7
  },
  date: {
    color: '#E8E4FF',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 10
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14
  },
  pill: {
    borderRadius: 999,
    backgroundColor: '#7F77DD',
    paddingHorizontal: 10,
    paddingVertical: 5
  },
  pillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800'
  }
})
