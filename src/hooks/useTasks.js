import { useState, useEffect, useCallback } from 'react';
import { taskService } from '../services/api';

const getId = t => t._id || t.id;

export function useTasks(isAuthenticated) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await taskService.getAll();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar las tareas');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) fetchTasks();
    else setTasks([]);
  }, [isAuthenticated, fetchTasks]);

  const createTask = async (taskData) => {
    const newTask = await taskService.create(taskData);
    setTasks(prev => [newTask, ...prev]);
    return newTask;
  };

  const updateTask = async (id, taskData) => {
    const updated = await taskService.update(id, taskData);
    setTasks(prev => prev.map(t => (getId(t) === id ? updated : t)));
    return updated;
  };

  const deleteTask = async (id) => {
    await taskService.remove(id);
    setTasks(prev => prev.filter(t => getId(t) !== id));
  };

  return { tasks, loading, error, fetchTasks, createTask, updateTask, deleteTask };
}
