const { getDefaultConfig } = require('expo/metro-config')
const { withUniwindConfig } = require('uniwind/metro')
const config = getDefaultConfig(__dirname)
// Changing build-time public options must invalidate previously transformed guest modules.
config.cacheVersion += JSON.stringify([
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  process.env.EXPO_PUBLIC_TUTOR,
])
module.exports = withUniwindConfig(config, { cssEntryFile: './global.css' })
