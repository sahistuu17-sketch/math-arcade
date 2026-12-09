import NumericMode from './NumericMode.jsx'
import OperatorMode from './OperatorMode.jsx'
import QuizMode from './QuizMode.jsx'
import FallingMode from './FallingMode.jsx'

// mode id -> component. Add new modes here (and in src/data/modes.js).
export const MODE_COMPONENTS = {
  arcade: NumericMode,
  timeattack: NumericMode,
  operator: OperatorMode,
  quiz: QuizMode,
  review: NumericMode,
  zen: NumericMode,
  daily: NumericMode,
  falling: FallingMode,
}
