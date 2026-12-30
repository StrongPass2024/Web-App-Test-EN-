import AsyncStorage from '@react-native-async-storage/async-storage'
export async function deviceStore(onError) {
  const keys = (await AsyncStorage.getAllKeys()).filter((key) => key.startsWith('folio-english-1:'))
  const values = new Map(await AsyncStorage.multiGet(keys))
  let writes = Promise.resolve()
  return {
    getItem: (key) => values.get(key) ?? null,
    removeItem(key) {
      values.delete(key)
      writes = writes.then(() => AsyncStorage.removeItem(key)).catch(onError)
    },
    setItem(key, value) {
      values.set(key, value)
      writes = writes.then(() => AsyncStorage.setItem(key, value)).catch(onError)
    },
  }
}
export const initialRoute = () => 'learn'
export function pushRoute() {}
export const listenRoute = () => () => {}
