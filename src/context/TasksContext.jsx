import { createContext, useContext } from 'react';
import { useTasks } from '../hooks/useTasks';
import { useAuthContext } from './AuthContext';

const TasksContext = createContext(null);

export function TasksProvider({ children }) {
  const { isAuthenticated } = useAuthContext();
  const tasks = useTasks(isAuthenticated);
  return <TasksContext.Provider value={tasks}>{children}</TasksContext.Provider>;
}

export const useTasksContext = () => useContext(TasksContext);
