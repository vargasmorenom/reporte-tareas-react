import { useTasksContext } from '../context/TasksContext';
import TaskChart from '../components/TaskChart';

export default function ChartPage() {
  const { tasks } = useTasksContext();
  return <TaskChart tasks={tasks} />;
}
