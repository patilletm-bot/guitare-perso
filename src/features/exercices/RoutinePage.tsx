import { useParams } from 'react-router-dom';
import { getRoutine } from '../../content/routines';
import { NotFound } from '../../ui/NotFound';
import { SessionPlayer } from '../seance/SessionPlayer';
import { routinePlan } from '../seance/plan';

export function RoutinePage() {
  const { routineId = '' } = useParams();
  const routine = getRoutine(routineId);
  if (!routine) return <NotFound back="/exercices" />;
  return <SessionPlayer key={routine.id} plan={routinePlan(routine)} back={{ to: '/exercices', label: 'Exercices' }} startLabel="Commencer la routine" />;
}
