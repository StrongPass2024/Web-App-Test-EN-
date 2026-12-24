// Keep exported assets beside index.html at both the site root and a Pages subpath.
const publicKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
if (publicKey && !publicKey.startsWith('sb_publishable_')) {
  throw new Error('Folio requires a Supabase publishable key. Never put secret keys in EXPO_PUBLIC_ variables.')
}
export default ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    baseUrl: process.env.FOLIO_BASE_PATH ?? (process.env.NODE_ENV === 'production' ? '.' : ''),
  },
})
