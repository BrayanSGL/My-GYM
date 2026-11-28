import { parseCsv } from '@/lib/csv'
import { DAYS_OF_WEEK, MUSCLE_GROUPS, type DayOfWeek, type MuscleGroup } from '@/types/database'

export interface ImportedRoutineRow {
  day: DayOfWeek
  orderIndex: number
  exerciseName: string
  muscleGroup: MuscleGroup
  schemeText: string
  restSeconds: number | null
  techniqueNotes: string | null
  active: boolean
}

export interface ParsedRoutineCsv {
  rows: ImportedRoutineRow[]
  errors: string[]
  warnings: string[]
}

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
}

const HEADER_ALIASES = {
  day: ['dia'],
  order: ['orden'],
  exercise: ['ejercicio'],
  group: ['grupo muscular', 'grupo'],
  scheme: ['esquema'],
  rest: ['descanso'],
  notes: ['notas de tecnica', 'notas', 'nota'],
  active: ['activo'],
} as const

type HeaderKey = keyof typeof HEADER_ALIASES

// Acepta "Descanso 1:45 min", "2 min", "45 s", "90" (segundos). En un rango toma el primer valor.
export function parseRestSeconds(text: string): number | null {
  const value = normalizeText(text).replace(/^descanso\s*/, '')
  if (!value) return null
  const clock = value.match(/(\d+):(\d{2})/)
  if (clock) return Number(clock[1]) * 60 + Number(clock[2])
  const minutes = value.match(/(\d+(?:[.,]\d+)?)\s*min/)
  if (minutes) return Math.round(Number(minutes[1].replace(',', '.')) * 60)
  const seconds = value.match(/(\d+)/)
  return seconds ? Number(seconds[1]) : null
}

export function parseRoutineCsv(text: string): ParsedRoutineCsv {
  const result: ParsedRoutineCsv = { rows: [], errors: [], warnings: [] }
  const table = parseCsv(text)
  if (table.length < 2) {
    result.errors.push('El archivo está vacío o no tiene filas de ejercicios.')
    return result
  }

  const headers = table[0].map(normalizeText)
  const columnOf = (key: HeaderKey): number => headers.findIndex((h) => (HEADER_ALIASES[key] as readonly string[]).includes(h))
  const columns = {
    day: columnOf('day'),
    order: columnOf('order'),
    exercise: columnOf('exercise'),
    group: columnOf('group'),
    scheme: columnOf('scheme'),
    rest: columnOf('rest'),
    notes: columnOf('notes'),
    active: columnOf('active'),
  }

  const missing = (['day', 'exercise', 'scheme'] as const).filter((key) => columns[key] === -1)
  if (missing.length > 0) {
    const labels = { day: 'Día', exercise: 'Ejercicio', scheme: 'Esquema' }
    result.errors.push(`Faltan columnas obligatorias: ${missing.map((k) => labels[k]).join(', ')}.`)
    return result
  }

  const cell = (row: string[], index: number): string => (index === -1 ? '' : (row[index] ?? '').trim())
  const nextOrder = new Map<DayOfWeek, number>()
  let unknownGroups = 0
  let unparsedRests = 0

  table.slice(1).forEach((row, i) => {
    const line = i + 2
    const dayText = normalizeText(cell(row, columns.day))
    const day = DAYS_OF_WEEK.find((d) => d.value === dayText || normalizeText(d.label) === dayText)?.value
    const exerciseName = cell(row, columns.exercise)
    const schemeText = cell(row, columns.scheme)

    if (!day) {
      result.errors.push(`Fila ${line}: el día "${cell(row, columns.day)}" no es válido (usá Lunes a Domingo).`)
      return
    }
    if (!exerciseName) {
      result.errors.push(`Fila ${line}: falta el nombre del ejercicio.`)
      return
    }
    if (!schemeText) {
      result.errors.push(`Fila ${line}: falta el esquema de "${exerciseName}".`)
      return
    }

    const groupText = normalizeText(cell(row, columns.group))
    const group = MUSCLE_GROUPS.find((g) => g.value === groupText || normalizeText(g.label) === groupText)?.value
    if (groupText && !group) unknownGroups++

    const restText = cell(row, columns.rest)
    const restSeconds = parseRestSeconds(restText)
    if (restText && restSeconds === null) unparsedRests++

    const orderValue = Number(cell(row, columns.order))
    const orderIndex = Number.isFinite(orderValue) && orderValue > 0 ? orderValue : (nextOrder.get(day) ?? 1)
    nextOrder.set(day, orderIndex + 1)

    const activeText = normalizeText(cell(row, columns.active))
    result.rows.push({
      day,
      orderIndex,
      exerciseName,
      muscleGroup: group ?? 'otro',
      schemeText,
      restSeconds,
      techniqueNotes: cell(row, columns.notes) || null,
      active: !['no', 'false', '0'].includes(activeText),
    })
  })

  if (unknownGroups > 0) result.warnings.push(`${unknownGroups} ejercicio(s) con grupo muscular desconocido se crearán como "Otro".`)
  if (unparsedRests > 0) result.warnings.push(`${unparsedRests} descanso(s) no se pudieron interpretar y quedarán vacíos.`)
  if (result.rows.length === 0 && result.errors.length === 0) result.errors.push('No se encontraron ejercicios para importar.')
  return result
}
