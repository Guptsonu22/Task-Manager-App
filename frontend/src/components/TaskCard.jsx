import { useState } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import toast from 'react-hot-toast';

const STAGE_CONFIG = {
  Todo: {
    badge: 'badge-todo',
    next: 'In Progress',
    nextLabel: '→ Start',
  },
  'In Progress': {
    badge: 'badge-inprogress',
    next: 'Done',
    nextLabel: '→ Done',
  },
  Done: {
    badge: 'badge-done',
    next: null,
    nextLabel: null,
  },
};

const getDueDateStatus = (dueDate) => {
  if (!dueDate) return null;
  const now = new Date();
  const due = new Date(dueDate);
  // Reset time to compare dates only
  now.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  const diffDays = Math.round((due - now) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return { label: `Overdue ${Math.abs(diffDays)}d`, cls: 'text-red-400 bg-red-500/10 border-red-500/30' };
  if (diffDays === 0) return { label: 'Due Today', cls: 'text-orange-400 bg-orange-500/10 border-orange-500/30' };
  if (diffDays === 1) return { label: 'Due Tomorrow', cls: 'text-amber-400 bg-amber-500/10 border-amber-500/30' };
  if (diffDays <= 3) return { label: `Due in ${diffDays}d`, cls: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' };
  return { label: `Due ${due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`, cls: 'text-slate-400 bg-slate-700/40 border-slate-600/40' };
};

const TaskCard = ({ task, index, onEdit, onDelete, onStageChange }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

  const config = STAGE_CONFIG[task.stage] || STAGE_CONFIG['Todo'];
  const dueDateStatus = getDueDateStatus(task.dueDate);

  const formatCreated = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    setIsDeleting(true);
    try {
      await onDelete(task._id);
    } catch {
      setIsDeleting(false);
    }
  };

  const handleStageChange = async () => {
    if (!config.next) return;
    setIsMoving(true);
    try {
      await onStageChange(task._id, config.next);
    } catch {
      setIsMoving(false);
    }
  };

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          id={`task-${task._id}`}
          className={`
            card group p-4 select-none
            transition-all duration-300
            hover:border-white/20 hover:shadow-lg hover:shadow-indigo-900/20 hover:-translate-y-1
            ${snapshot.isDragging
              ? 'border-indigo-500/70 shadow-2xl shadow-indigo-900/50 rotate-1 scale-105 opacity-95'
              : 'animate-slide-in'
            }
          `}
        >
          {/* Drag handle — top strip */}
          <div
            {...provided.dragHandleProps}
            className="flex items-center gap-1.5 mb-2.5 cursor-grab active:cursor-grabbing"
            title="Drag to move"
          >
            <svg className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 transition-colors" fill="currentColor" viewBox="0 0 20 20">
              <path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 14zm6-8a2 2 0 1 0-.001-4.001A2 2 0 0 0 13 6zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 14z"/>
            </svg>
            <span className={`badge ${config.badge} text-xs`}>{task.stage}</span>
          </div>

          {/* Title */}
          <h3 className="font-semibold text-slate-100 text-sm leading-snug line-clamp-2 mb-1.5 group-hover:text-white transition-colors">
            {task.title}
          </h3>

          {/* Description */}
          {task.description && (
            <p className="text-slate-400 text-xs leading-relaxed line-clamp-2 mb-2.5">
              {task.description}
            </p>
          )}

          {/* Due date badge */}
          {dueDateStatus && (
            <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-medium mb-2.5 ${dueDateStatus.cls}`}>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {dueDateStatus.label}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-2.5 border-t border-slate-700/50">
            <span className="text-slate-600 text-xs">{formatCreated(task.createdAt)}</span>

            <div className="flex items-center gap-2">
              {/* Move stage */}
              {config.next && (
                <button
                  id={`move-task-${task._id}`}
                  onClick={handleStageChange}
                  disabled={isMoving}
                  title={`Move to ${config.next}`}
                  className="px-2.5 py-1 text-xs font-medium rounded-md bg-slate-700/50 hover:bg-indigo-600/30
                             text-slate-300 hover:text-indigo-300 transition-all duration-150
                             border border-slate-700 hover:border-indigo-600/40 disabled:opacity-50"
                >
                  {isMoving ? '...' : config.nextLabel}
                </button>
              )}

              {/* Edit */}
              <button
                id={`edit-task-${task._id}`}
                onClick={() => onEdit(task)}
                title="Edit task"
                className="p-2 rounded-md hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-all duration-150"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>

              {/* Delete */}
              <button
                id={`delete-task-${task._id}`}
                onClick={handleDelete}
                disabled={isDeleting}
                title="Delete task"
                className="p-2 rounded-md hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all duration-150 disabled:opacity-50"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default TaskCard;
