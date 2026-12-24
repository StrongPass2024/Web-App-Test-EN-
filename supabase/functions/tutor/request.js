export function tutorRequest(body, model) {
  const {consent,level,lang,mode,turns} = body || {}
  const languages = {lo:'Lao',en:'English',th:'Thai'}
  if (!model || consent !== true || !['A1','A2','B1','B2','C1','C2'].includes(level) ||
      !Object.hasOwn(languages,lang) || !['chat','writing','restaurant','airport','hotel','school','interview','daily'].includes(mode) ||
      !Array.isArray(turns) || turns.length % 2 !== 1 || turns.length > 7 ||
      turns.some((v,i) => v?.role !== (i % 2 ? 'assistant' : 'user') || typeof v.content !== 'string' ||
        !v.content.trim() || v.content.length > 3000)) throw Error('Invalid request')
  const task = mode === 'writing'
    ? 'Provide corrected English, then explain grammar, spelling and sentence structure changes. Preserve the original meaning.'
    : 'Hold a short English conversation in this setting: ' + mode + '. Ask one question per reply.'
  const prompt = 'You are a school English tutor. Use CEFR ' + level + ' English. Explain in ' + languages[lang] +
    '. Stay on language practice. Do not request personal information. Do not give a pronunciation or fluency score. ' + task
  return {model, max_tokens:500, messages:[{role:'system',content:prompt}, ...turns.map(({role,content})=>({role,content}))]}
}
