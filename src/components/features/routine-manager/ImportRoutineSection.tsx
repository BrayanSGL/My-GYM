import { useRef, useState, type ChangeEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { normalizeText, parseRoutineCsv, type ParsedRoutineCsv } from '@/lib/importRoutine'
import { downloadRoutineCsvExample } from '@/lib/routineCsvExample'
import type { Exercise } from '@/types/database'

interface ImportRoutineSectionProps {
  exercises: Exercise[]
  onImport: (name: string, rows: ParsedRoutineCsv['rows']) => Promise<void>
}

const MAX_LISTED_ERRORS = 5

export function ImportRoutineSection({ exercises, onImport }: ImportRoutineSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [parsed, setParsed] = useState<ParsedRoutineCsv | null>(null)
  const [name, setName] = useState('')
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setImportError(null)
    setParsed(parseRoutineCsv(await file.text()))
    setName(file.name.replace(/\.csv$/i, '').replace(/^rutina-/i, '').replace(/[-_]+/g, ' ').trim())
  }

  const reset = () => {
    setParsed(null)
    setName('')
    setImportError(null)
  }

  const handleImport = async () => {
    if (!parsed || !name.trim()) return
    setImporting(true)
    setImportError(null)
    try {
      await onImport(name.trim(), parsed.rows)
      reset()
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'No se pudo importar la rutina.')
    } finally {
      setImporting(false)
    }
  }

  const knownNames = new Set(exercises.map((ex) => normalizeText(ex.name)))
  const newExercises = parsed ? new Set(parsed.rows.map((r) => normalizeText(r.exerciseName)).filter((n) => !knownNames.has(n))).size : 0
  const dayCount = parsed ? new Set(parsed.rows.map((r) => r.day)).size : 0
  const canImport = parsed !== null && parsed.errors.length === 0 && parsed.rows.length > 0 && name.trim() !== ''

  return (
    <div className="flex flex-col gap-3">
      <input ref={fileInputRef} type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" />
      {!parsed && (
        <div className="flex flex-col gap-2">
          <Button type="button" variant="secondary" onClick={() => fileInputRef.current?.click()}>
            Importar rutina desde CSV
          </Button>
          <button
            type="button"
            onClick={downloadRoutineCsvExample}
            className="self-center text-sm text-accent-primary underline-offset-2 hover:underline"
          >
            Descargar CSV de ejemplo
          </button>
        </div>
      )}

      {parsed && (
        <Card className="flex flex-col gap-3">
          <p className="text-lg text-text-primary">Importar rutina</p>

          {parsed.errors.length > 0 ? (
            <div className="flex flex-col gap-1">
              <p className="text-sm text-danger">Corregí el archivo y volvé a subirlo:</p>
              <ul className="list-disc pl-5 text-sm text-danger">
                {parsed.errors.slice(0, MAX_LISTED_ERRORS).map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
              {parsed.errors.length > MAX_LISTED_ERRORS && (
                <p className="text-sm text-danger">…y {parsed.errors.length - MAX_LISTED_ERRORS} error(es) más.</p>
              )}
            </div>
          ) : (
            <>
              <p className="text-sm text-text-secondary">
                {parsed.rows.length} ejercicios en {dayCount} día(s)
                {newExercises > 0 ? ` · se crearán ${newExercises} ejercicio(s) nuevo(s) en el catálogo` : ''}
              </p>
              <Input label="Nombre de la rutina" value={name} onChange={(e) => setName(e.target.value)} />
            </>
          )}

          {parsed.warnings.map((warning) => (
            <p key={warning} className="text-sm text-accent-secondary">
              {warning}
            </p>
          ))}
          {importError && <p className="text-sm text-danger">{importError}</p>}

          <div className="flex gap-2">
            {parsed.errors.length === 0 && (
              <Button type="button" onClick={handleImport} disabled={!canImport || importing} className="flex-1">
                {importing ? 'Importando…' : 'Importar'}
              </Button>
            )}
            <Button type="button" variant="secondary" onClick={parsed.errors.length > 0 ? () => fileInputRef.current?.click() : reset}>
              {parsed.errors.length > 0 ? 'Elegir otro archivo' : 'Cancelar'}
            </Button>
            {parsed.errors.length > 0 && (
              <Button type="button" variant="secondary" onClick={reset}>
                Cerrar
              </Button>
            )}
          </div>

          <p className="text-xs text-text-muted">
            Columnas: Día, Orden, Ejercicio, Grupo muscular, Esquema, Descanso, Notas de técnica, Activo (el mismo formato que "Descargar rutina actual"). Obligatorias: Día, Ejercicio y Esquema. La rutina se crea nueva y sin activar.{' '}
            <button type="button" onClick={downloadRoutineCsvExample} className="text-accent-primary underline-offset-2 hover:underline">
              Descargar CSV de ejemplo
            </button>
          </p>
        </Card>
      )}
    </div>
  )
}
