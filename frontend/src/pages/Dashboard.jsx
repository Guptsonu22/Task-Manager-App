import { useState, useEffect, useCallback } from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import Navbar from '../components/Navbar';
import Column from '../components/Column';
import TaskForm from '../components/TaskForm';
import { taskApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STAGES = ['Todo', 'In Progress', 'Done'];

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultStage, setDefaultStage] = useState('Todo');

  // Fetch all tasks
  const fetchTasks = useCallback(async () => {
    try {
      setError(null);
      setIsLoading(true);
      const { data } = await taskApi.getAll();
      setTasks(data);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load tasks';
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // ── Drag & Drop ───────────────────────────────────────────────
  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    // Dropped outside any column
    if (!destination) return;

    // Dropped in same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) return;

    const newStage = destination.droppableId;
    const oldStage = source.droppableId;

    // Same column — no stage change needed (just reorder locally)
    if (newStage === oldStage) {
      // Reorder within column
      const columnTasks = tasks.filter((t) => t.stage === newStage);
      const otherTasks = tasks.filter((t) => t.stage !== newStage);
      const [moved] = columnTasks.splice(source.index, 1);
      columnTasks.splice(destination.index, 0, moved);
      setTasks([...otherTasks, ...columnTasks]);
      return;
    }

    // Cross-column move — update stage optimistically
    setTasks((prev) =>
      prev.map((t) => (t._id === draggableId ? { ...t, stage: newStage } : t))
    );

    try {
      await taskApi.update(draggableId, { stage: newStage });
      toast.success(`Moved to ${newStage}! ✓`);
    } catch {
      // Revert on failure
      setTasks((prev) =>
        prev.map((t) => (t._id === draggableId ? { ...t, stage: oldStage } : t))
      );
      toast.error('Failed to move task');
    }
  };

  // ── Task Handlers ─────────────────────────────────────────────
  const handleAddTask = (stage = 'Todo') => {
    setEditingTask(null);
    setDefaultStage(stage);
    setModalOpen(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setDefaultStage(task.stage);
    setModalOpen(true);
  };

  const handleSubmitTask = async (formData) => {
    try {
      if (editingTask) {
        const { data } = await taskApi.update(editingTask._id, formData);
        setTasks((prev) => prev.map((t) => (t._id === data._id ? data : t)));
        toast.success('Task updated ✓');
      } else {
        const { data } = await taskApi.create(formData);
        setTasks((prev) => [data, ...prev]);
        toast.success('Task created 🎉');
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Operation failed';
      toast.error(message);
      throw err;
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await taskApi.delete(taskId);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      toast.success('Task deleted');
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete task';
      toast.error(message);
      throw err;
    }
  };

  const handleStageChange = async (taskId, newStage) => {
    const oldTask = tasks.find((t) => t._id === taskId);
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, stage: newStage } : t))
    );
    try {
      const { data } = await taskApi.update(taskId, { stage: newStage });
      setTasks((prev) => prev.map((t) => (t._id === data._id ? data : t)));
      toast.success(`Moved to ${newStage}!`);
    } catch (err) {
      // Revert
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? oldTask : t))
      );
      const message = err.response?.data?.message || 'Failed to update stage';
      toast.error(message);
      throw err;
    }
  };

  // ── Computed stats ────────────────────────────────────────────
  const tasksByStage = STAGES.reduce((acc, stage) => {
    acc[stage] = tasks.filter((t) => t.stage === stage);
    return acc;
  }, {});

  const totalTasks = tasks.length;
  const doneTasks = tasksByStage['Done']?.length || 0;
  const progressPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return (
    <div className="min-h-screen bg-mesh">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 sm:mb-8">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100">My Board</h1>
            <p className="text-slate-400 text-sm mt-1">
              Welcome back, <span className="text-indigo-400 font-medium">{user?.name}</span>!{' '}
              {!isLoading && (
                totalTasks > 0
                  ? `${totalTasks} task${totalTasks !== 1 ? 's' : ''} · ${doneTasks} done`
                  : 'Start by adding a task ↓'
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Progress bar */}
            {!isLoading && totalTasks > 0 && (
              <div className="hidden sm:flex items-center gap-2.5 bg-slate-800/60 border border-slate-700/50 rounded-xl px-4 py-2">
                <div className="w-20 h-1.5 rounded-full bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-700"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="text-slate-400 text-xs font-medium whitespace-nowrap">
                  {progressPercent}% done
                </span>
              </div>
            )}

            <button
              id="open-add-task-btn"
              onClick={() => handleAddTask('Todo')}
              className="btn-primary text-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              New Task
            </button>
          </div>
        </div>

        {/* Drag & Drop hint */}
        {!isLoading && totalTasks > 0 && (
          <p className="text-slate-600 text-xs mb-4 flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
            </svg>
            Drag tasks between columns to change their stage
          </p>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-slate-200 font-semibold mb-1">Failed to load tasks</h3>
            <p className="text-slate-500 text-sm mb-4">{error}</p>
            <button onClick={fetchTasks} className="btn-primary">Try Again</button>
          </div>
        )}

        {/* Kanban Board */}
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {STAGES.map((stage) => (
              <Column
                key={stage}
                stage={stage}
                tasks={tasksByStage[stage] || []}
                isLoading={isLoading}
                onAddTask={handleAddTask}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
                onStageChange={handleStageChange}
              />
            ))}
          </div>
        </DragDropContext>
      </main>

      {/* Task Modal */}
      <TaskForm
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSubmitTask}
        editingTask={editingTask}
        defaultStage={defaultStage}
      />
    </div>
  );
};

export default Dashboard;
