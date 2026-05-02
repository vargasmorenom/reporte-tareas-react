import { useState, useMemo } from 'react';
import { useTasksContext } from '../context/TasksContext';
import { useToast } from '../context/ToastContext';
import TaskFilters from '../components/TaskFilters';
import TaskList from '../components/TaskList';
import TaskForm from '../components/TaskForm';
import ConfirmDialog from '../components/ConfirmDialog';

const getId = t => t._id || t.id;

export default function TasksPage() {
  const { tasks, loading, error, createTask, updateTask, deleteTask } = useTasksContext();
  const { showToast } = useToast();

  const [search, setSearch]             = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [editingTask, setEditingTask]   = useState(null);
  const [showForm, setShowForm]         = useState(false);
  const [confirmId, setConfirmId]       = useState(null);

  const filteredTasks = useMemo(() => tasks.filter(task => {
    const matchesStatus =
      statusFilter === 'todos' || task.status?.toLowerCase() === statusFilter;
    const query = search.toLowerCase();
    const matchesSearch =
      !query ||
      String(getId(task)).includes(query) ||
      task.title?.toLowerCase().includes(query) ||
      task.status?.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  }), [tasks, search, statusFilter]);

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleFormSubmit = async (formData) => {
    if (editingTask) {
      await updateTask(getId(editingTask), formData);
      showToast('Tarea actualizada correctamente');
    } else {
      await createTask(formData);
      showToast('Tarea creada correctamente');
    }
  };

  const handleDeleteConfirm = async () => {
    await deleteTask(confirmId);
    setConfirmId(null);
    showToast('Tarea eliminada', 'info');
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  return (
    <>
      <div className="page-toolbar">
        <span className="results-info">
          {filteredTasks.length} tarea{filteredTasks.length !== 1 ? 's' : ''} encontrada{filteredTasks.length !== 1 ? 's' : ''}
        </span>
        <button
          className="btn btn-primary"
          onClick={() => { setEditingTask(null); setShowForm(true); }}
        >
          + Nueva Tarea
        </button>
      </div>

      <TaskFilters
        search={search}
        onSearchChange={setSearch}
        status={statusFilter}
        onStatusChange={setStatusFilter}
      />

      <TaskList
        tasks={filteredTasks}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={setConfirmId}
      />

      {showForm && (
        <TaskForm
          task={editingTask}
          onSubmit={handleFormSubmit}
          onClose={handleCloseForm}
        />
      )}

      {confirmId && (
        <ConfirmDialog
          message="¿Estás seguro de que deseas eliminar esta tarea? Esta acción no se puede deshacer."
          onConfirm={handleDeleteConfirm}
          onCancel={() => setConfirmId(null)}
        />
      )}
    </>
  );
}
