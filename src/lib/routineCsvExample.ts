import { downloadCsv, toCsv } from '@/lib/csv'
import { ROUTINE_CSV_HEADER } from '@/lib/exportRoutine'

// Muestra todos los formatos que acepta el importador: descansos en min / m:ss / s / número,
// superseries y circuitos como filas consecutivas, ejercicios por lado y una alternativa inactiva.
const EXAMPLE_ROWS: string[][] = [
  ['Lunes', '1', 'Sentadilla con barra', 'Piernas', '4×6-8, RIR 2', '2 min', 'Día A. Profundidad completa, talones firmes.', 'Sí'],
  ['Lunes', '2', 'Press de banca con mancuernas', 'Pecho', '3×8-10', '1:45 min', 'Codos ~45°. Rango real de descanso: 1:30-2 min.', 'Sí'],
  ['Lunes', '3', 'Remo en polea baja (agarre neutro)', 'Espalda', '3×10-12', '90', 'Tira al ombligo, pecho arriba, sin balancear el torso.', 'Sí'],
  ['Lunes', '4', 'Elevaciones laterales con mancuernas', 'Hombros', '3×12-15', '1 min', 'Peso ligero, sin impulso, hasta la línea del hombro.', 'Sí'],
  ['Lunes', '5', 'Plancha abdominal', 'Core', '3×30-45 s', '45 s', 'Glúteos apretados, no dejar caer la cadera.', 'Sí'],
  ['Miércoles', '1', 'Peso muerto rumano con barra', 'Piernas', '3×8-10', '2 min', 'Día B. Cadera atrás, espalda neutra, peso cerca del cuerpo.', 'Sí'],
  ['Miércoles', '2', 'Jalón al pecho en polea', 'Espalda', '4×8-10', '2 min', 'Hombros "atrás y abajo" antes de tirar, sin recostarse.', 'Sí'],
  ['Miércoles', '3', 'Dominada asistida', 'Espalda', '4×6-8', '2 min', 'Alternativa al jalón: queda inactiva, activala desde el editor si la preferís.', 'No'],
  ['Miércoles', '4', 'Press militar sentado con mancuernas', 'Hombros', '3×8-10', '1:45 min', 'Core firme, sin arquear la espalda baja.', 'Sí'],
  ['Miércoles', '5', 'Zancadas caminando con mancuernas', 'Piernas', '3×10-12 por pierna', '1:30 min', 'Torso vertical, paso amplio, rodilla no choca el suelo.', 'Sí'],
  ['Miércoles', '6', 'Curl de bíceps', 'Bíceps', '3×10-12', '0', 'Superset con Face Pull: hacelo seguido del siguiente ejercicio.', 'Sí'],
  ['Miércoles', '7', 'Face Pull', 'Hombros', '3×10-12', '1 min', 'Superset con Curl de bíceps; el descanso va después del par. Codos altos.', 'Sí'],
  ['Viernes', '1', 'Hip Thrust (barra)', 'Glúteo', '3×8-10', '2 min', 'Día C. Pausa 1 s arriba, sin hiperextender lumbar.', 'Sí'],
  ['Viernes', '2', 'Remo con mancuerna a una mano', 'Espalda', '3×8-10 por lado', '2 min', 'Espalda plana, tira con el codo, no con el brazo.', 'Sí'],
  ['Viernes', '3', 'Sentadilla búlgara (split squat)', 'Piernas', '3×8-10 por pierna', '1:30 min', 'Pie trasero elevado, baja recto, no hacia adelante.', 'Sí'],
  ['Viernes', '4', 'Swing con kettlebell', 'Metabólico', '3 rondas × 40 s trabajo / 20 s descanso', '', 'Circuito con Mountain climbers, alternando rondas.', 'Sí'],
  ['Viernes', '5', 'Mountain climbers', 'Core', '3 rondas × 40 s trabajo / 20 s descanso', '', 'Circuito con Swing con kettlebell.', 'Sí'],
  ['Viernes', '6', 'Plancha lateral', 'Core', '3×30-40 s por lado', '30 s', 'Cadera arriba, línea recta cabeza-talón.', 'Sí'],
]

export function downloadRoutineCsvExample(): void {
  downloadCsv('ejemplo-rutina-mi-gym.csv', toCsv([ROUTINE_CSV_HEADER, ...EXAMPLE_ROWS]))
}
