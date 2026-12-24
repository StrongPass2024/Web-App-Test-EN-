// Keep exported assets beside index.html at both the site root and a Pages subpath.
export default ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    baseUrl: process.env.FOLIO_BASE_PATH ?? (process.env.NODE_ENV === 'production' ? '.' : ''),
  },
})
