// GitHub Pages hosts this project below the repository path. Local Expo previews use the root.
export default ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    baseUrl: process.env.FOLIO_BASE_PATH ?? (process.env.GITHUB_ACTIONS === 'true' ? '/Web-App-Test-EN-' : ''),
  },
})
