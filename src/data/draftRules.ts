import type { ErrorTypeId } from './errorTypes'

export interface DraftHit {
  id: string
  errorType: ErrorTypeId
  pattern: RegExp
  label: string
  tip: string
  replaceHint?: string
}

/** Heuristic detectors for typical speech issues in essay drafts */
export const DRAFT_RULES: DraftHit[] = [
  {
    id: 'r1',
    errorType: 'compatibility',
    pattern: /повыша(ет|ют|л|ла|ли)?\s+проблему/gi,
    label: '«повышать проблему»',
    tip: 'Устойчиво: поднимать / ставить проблему.',
    replaceHint: 'поднимает проблему',
  },
  {
    id: 'r2',
    errorType: 'meaning',
    pattern: /игра(ет|ют|л|ла|ли)?\s+(большое\s+)?значение/gi,
    label: 'смешение «играть роль» и «иметь значение»',
    tip: 'Правильно: имеет значение / играет роль.',
    replaceHint: 'имеет значение',
  },
  {
    id: 'r3',
    errorType: 'compatibility',
    pattern: /уделя(ет|ют|л|ла|ли)?\s+(огромное\s+|большое\s+)?значение/gi,
    label: '«уделять значение»',
    tip: 'Уделять внимание или придавать значение.',
    replaceHint: 'придаёт значение',
  },
  {
    id: 'r4',
    errorType: 'pleonasm',
    pattern: /вернул(ся|ась|ись|ось)?\s+обратно/gi,
    label: 'плеоназм «вернуться обратно»',
    tip: 'Достаточно: вернулся.',
    replaceHint: 'вернулся',
  },
  {
    id: 'r5',
    errorType: 'pleonasm',
    pattern: /(январ|феврал|март|апрел|ма|июн|июл|август|сентябр|октябр|ноябр|декабр)\w*\s+месяц(е|а|у)?/gi,
    label: 'плеоназм «месяц» после названия месяца',
    tip: 'Пишите просто: в декабре, в мае.',
  },
  {
    id: 'r6',
    errorType: 'tautology',
    pattern: /авторская\s+позиция\s+автора/gi,
    label: 'тавтология',
    tip: 'Достаточно: позиция автора / авторская позиция.',
    replaceHint: 'позиция автора',
  },
  {
    id: 'r7',
    errorType: 'style',
    pattern: /\bтипа\b/gi,
    label: 'разговорное «типа»',
    tip: 'В сочинении ЕГЭ лучше нейтральные связки: словно, как будто, будто бы — или без частицы.',
  },
  {
    id: 'r8',
    errorType: 'style',
    pattern: /\bкороче\b/gi,
    label: 'разговорное «короче»',
    tip: 'Замените на: итак, таким образом, в итоге.',
  },
  {
    id: 'r9',
    errorType: 'colloquial',
    pattern: /\b(филонит|замутил|обставляет|залип|бабки|оттяг)\w*/gi,
    label: 'просторечие / жаргон',
    tip: 'Замените нейтральным книжным словом.',
  },
  {
    id: 'r10',
    errorType: 'emotion',
    pattern: /\b(суперск\w*|просто\s+огонь|нереально\s+крутой|бомба)\b/gi,
    label: 'неуместная эмоциональная окраска',
    tip: 'Оценку давайте через аргумент, а не через сленг.',
  },
  {
    id: 'r11',
    errorType: 'paronym',
    pattern: /эффектн(ый|ая|ое|ые|ого|ой)\s+(анализ|решение|метод|способ)/gi,
    label: 'возможная путаница паронимов эффектный/эффективный',
    tip: 'Если речь о действенности — эффективный.',
    replaceHint: 'эффективный',
  },
  {
    id: 'r12',
    errorType: 'tautology',
    pattern: /писатель\s+пишет/gi,
    label: 'тавтология «писатель пишет»',
    tip: 'Синонимы: рассказывает, повествует, изображает.',
  },
  {
    id: 'r13',
    errorType: 'logic',
    pattern: /показывает\s+важность\s+через\s+образ/gi,
    label: 'речевая недостаточность',
    tip: 'Уточните: важность чего именно.',
  },
  {
    id: 'r14',
    errorType: 'compatibility',
    pattern: /повыша(ет|ют|л|ла|ли)?\s+тему/gi,
    label: '«повышать тему»',
    tip: 'Устойчиво: поднимать тему / ставить тему.',
    replaceHint: 'поднимает тему',
  },
  {
    id: 'r15',
    errorType: 'compatibility',
    pattern: /улучша(ет|ют|л|ла|ли)?\s+проблему/gi,
    label: '«улучшать проблему»',
    tip: 'Проблему поднимают, ставят, исследуют — но не улучшают.',
    replaceHint: 'поднимает проблему',
  },
]

export interface DraftMatch {
  rule: DraftHit
  match: string
  index: number
}

export function analyzeDraft(text: string): DraftMatch[] {
  const hits: DraftMatch[] = []
  for (const rule of DRAFT_RULES) {
    const re = new RegExp(rule.pattern.source, rule.pattern.flags)
    let m: RegExpExecArray | null
    while ((m = re.exec(text)) !== null) {
      hits.push({ rule, match: m[0], index: m.index })
      if (m.index === re.lastIndex) re.lastIndex++
    }
  }
  return hits.sort((a, b) => a.index - b.index)
}
