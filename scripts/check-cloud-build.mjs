import { spawnSync } from 'node:child_process'

const env = {
  ...process.env,
  FOLIO_MOCK_CLOUD: '1',
  EXPO_PUBLIC_SUPABASE_URL: 'https://folio-test.supabase.co',
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_local_fixture',
  EXPO_PUBLIC_TUTOR: '',
}
for (const args of [
  ['node_modules/expo/bin/cli','export','--platform','web','--output-dir','.expo/cloud-check'],
  ['scripts/browser-check.mjs','chrome'],
]) {
  const result = spawnSync(process.execPath,args,{stdio:'inherit',env})
  if (result.status !== 0) process.exit(result.status ?? 1)
}
