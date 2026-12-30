import { course } from '../../content/curriculum.js'
import { listeningLessons } from '../../content/listening.js'

export const speakingAudioId = (lessonId, index) => `speaking-${lessonId}-${index}`

export const audioCatalog = [
  ...listeningLessons.map(({ id, text }) => ({ id, text })),
  ...course.flatMap(lesson => lesson.examples.map((example, index) => ({
    id: speakingAudioId(lesson.id, index), text: example.text,
  }))),
]

export function audioEntry(manifest, id, text) {
  const entry = manifest?.[id]
  return entry?.text === text && /^[a-zA-Z0-9][\w-]*\.wav$/.test(entry?.file || '')
    ? entry : null
}
