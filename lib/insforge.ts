import { createClient } from '@insforge/sdk'

const client = createClient({
  baseUrl: process.env.EXPO_PUBLIC_INSFORGE_URL!,
  anonKey: process.env.EXPO_PUBLIC_INSFORGE_ANON_KEY!
})

export const insforge = Object.assign(client, {
  from: client.database.from.bind(client.database)
})
