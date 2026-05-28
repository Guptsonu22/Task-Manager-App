import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';
import SkeletonCard from './SkeletonCard';

const COLUMN_CONFIG = {
  Todo: {
    accent: 'bg-amber-500',
    glow: 'shadow-amber-500/20',
    headerText: 'text-amber-400',
    countBg: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    addBtn: 'hover:bg-amber-500/10 hover:text-amber-300 hover:border-amber-500/30',
    dropBg: 'bg-amber-500/5 border-amber-500/20',
    emptyTitle: 'No tasks yet',
    emptyDesc: 'Add your first task or drag one here',
    emptyIcon: (
      <svg className="w-10 h-10 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M12 12h.01M8 12h.01M16 12h.01" />
      </svg>
    ),
  },
  'In Progress': {
    accent: 'bg-blue-500',
    glow: 'shadow-blue-500/20',
    headerText: 'text-blue-400',
    countBg: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    addBtn: 'hover:bg-blue-500/10 hover:text-blue-300 hover:border-blue-500/30',
    dropBg: 'bg-blue-500/5 border-blue-500/20',
    emptyTitle: 'Nothing in progress',
    emptyDesc: 'Drag a task here to start working on it',
    emptyIcon: (
      <svg className="w-10 h-10 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  Done: {
    accent: 'bg-emerald-500',
    glow: 'shadow-emerald-500/20',
    headerText: 'text-emerald-400',
    countBg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    addBtn: 'hover:bg-emerald-500/10 hover:text-emerald-300 hover:border-emerald-500/30',
    dropBg: 'bg-emerald-500/5 border-emerald-500/20',
    emptyTitle: 'No completed tasks',
    emptyDesc: 'Tasks you finish will appear here',
    emptyIcon: (
      <svg className="w-10 h-10 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2}
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
};

const Column = ({ stage, tasks, isLoading, onAddTask, onEditTask, onDeleteTask, onStageChange }) => {
  const cfg = COLUMN_CONFIG[stage];
  const droppableId = stage;

  return (
    <div className="kanban-column" id={`column-${stage.toLowerCase().replace(' ', '-')}`}>
      {/* Column Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className={`w-2.5 h-2.5 rounded-full ${cfg.accent} shadow-sm`} />
          <h2 className={`font-bold text-sm tracking-widest ${cfg.headerText}`}>
            {stage.toUpperCase()}
          </h2>
          <span className={`badge border ${cfg.countBg}`}>
            {isLoading ? '—' : tasks.length}
          </span>
        </div>

        <button
          id={`add-task-${stage.toLowerCase().replace(' ', '-')}`}
          onClick={() => onAddTask(stage)}
          className={`p-1.5 rounded-lg border border-slate-700 text-slate-500
                     transition-all duration-150 ${cfg.addBtn}`}
          title={`Add task to ${stage}`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Divider */}
      <div className={`h-px ${cfg.accent} opacity-20 mb-3`} />

      {/* Droppable task area */}
      <Droppable droppableId={droppableId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`
              flex flex-col gap-2.5 flex-1 min-h-[200px] rounded-xl
              transition-all duration-200 p-1 -m-1
              ${snapshot.isDraggingOver
                ? `${cfg.dropBg} border border-dashed`
                : 'border border-transparent'
              }
            `}
          >
            {/* Skeleton loading */}
            {isLoading && (
              <>
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </>
            )}

            {/* Tasks */}
            {!isLoading && tasks.map((task, index) => (
              <TaskCard
                key={task._id}
                task={task}
                index={index}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                onStageChange={onStageChange}
              />
            ))}

            {provided.placeholder}

            {/* Empty State */}
            {!isLoading && tasks.length === 0 && !snapshot.isDraggingOver && (
              <div className="flex flex-col items-center justify-center py-10 text-center px-4 flex-1">
                <div className="w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700/40 flex items-center justify-center mb-3">
                  {cfg.emptyIcon}
                </div>
                <p className="text-slate-400 text-sm font-medium mb-1">{cfg.emptyTitle}</p>
                <p className="text-slate-600 text-xs leading-relaxed mb-3">{cfg.emptyDesc}</p>
                <button
                  onClick={() => onAddTask(stage)}
                  className={`text-xs px-3 py-1.5 rounded-lg border border-slate-700 
                             text-slate-500 transition-all duration-150 ${cfg.addBtn}`}
                >
                  + Add Task
                </button>
              </div>
            )}

            {/* Drop target hint while dragging over empty column */}
            {!isLoading && tasks.length === 0 && snapshot.isDraggingOver && (
              <div className="flex items-center justify-center py-8 text-center flex-1">
                <p className={`text-sm font-medium ${cfg.headerText}`}>Drop here ↓</p>
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default Column;
