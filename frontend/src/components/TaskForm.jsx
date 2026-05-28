import { useState, useEffect } from 'react';
import Loader from './Loader';

const STAGES = ['Todo', 'In Progress', 'Done'];

const TaskForm = ({ isOpen, onClose, onSubmit, editingTask, defaultStage = 'Todo' }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    stage: defaultStage,
    dueDate: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = Boolean(editingTask);

  // Populate form when editing
  useEffect(() => {
    if (editingTask) {
      setFormData({
        title: editingTask.title || '',
        description: editingTask.description || '',
        stage: editingTask.stage || 'Todo',
        dueDate: editingTask.dueDate
          ? new Date(editingTask.dueDate).toISOString().split('T')[0]
          : '',
      });
    } else {
      setFormData({ title: '', description: '', stage: defaultStage, dueDate: '' });
    }
    setErrors({});
  }, [editingTask, defaultStage, isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.trim().length < 1) {
      newErrors.title = 'Title cannot be empty';
    } else if (formData.title.trim().length > 100) {
      newErrors.title = 'Title cannot exceed 100 characters';
    }
    if (formData.description.length > 500) {
      newErrors.description = 'Description cannot exceed 500 characters';
    }
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error on change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit({
        title: formData.title.trim(),
        description: formData.description.trim(),
        stage: formData.stage,
        dueDate: formData.dueDate || null,
      });
      onClose();
    } catch {
      // Error handled in parent
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 id="modal-title" className="text-lg font-bold text-slate-100">
              {isEditing ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="text-slate-400 text-sm mt-0.5">
              {isEditing ? 'Update task details below' : 'Fill in the details for your new task'}
            </p>
          </div>
          <button
            id="close-modal-btn"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-all"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          {/* Title */}
          <div className="mb-4">
            <label htmlFor="task-title" className="form-label">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              id="task-title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter task title..."
              className={`form-input ${errors.title ? 'border-red-500 focus:ring-red-500' : ''}`}
              maxLength={100}
              autoFocus
            />
            {errors.title && (
              <p className="form-error">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="mb-4">
            <label htmlFor="task-description" className="form-label">
              Description
              <span className="text-slate-500 font-normal ml-1">(optional)</span>
            </label>
            <textarea
              id="task-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Add more details about the task..."
              rows={3}
              maxLength={500}
              className={`form-input resize-none ${errors.description ? 'border-red-500' : ''}`}
            />
            <div className="flex justify-between items-center mt-1">
              {errors.description ? (
                <p className="form-error">{errors.description}</p>
              ) : (
                <span />
              )}
              <span className="text-slate-600 text-xs ml-auto">
                {formData.description.length}/500
              </span>
            </div>
          </div>

          {/* Due Date */}
          <div className="mb-4">
            <label htmlFor="task-duedate" className="form-label">
              Due Date
              <span className="text-slate-500 font-normal ml-1">(optional)</span>
            </label>
            <input
              id="task-duedate"
              name="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              className="form-input [color-scheme:dark]"
            />
          </div>

          {/* Stage */}
          <div className="mb-6">
            <label className="form-label">Stage</label>
            <div className="flex gap-2">
              {STAGES.map((stage) => {
                const isSelected = formData.stage === stage;
                const stageColors = {
                  Todo: 'border-amber-500/60 bg-amber-500/20 text-amber-300',
                  'In Progress': 'border-blue-500/60 bg-blue-500/20 text-blue-300',
                  Done: 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300',
                };
                return (
                  <button
                    key={stage}
                    type="button"
                    id={`stage-${stage.toLowerCase().replace(' ', '-')}`}
                    onClick={() => setFormData((prev) => ({ ...prev, stage }))}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold border transition-all duration-150
                      ${isSelected
                        ? stageColors[stage]
                        : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-300'
                      }`}
                  >
                    {stage}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="button"
              id="cancel-task-btn"
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-task-btn"
              disabled={isSubmitting}
              className="btn-primary flex-1"
            >
              {isSubmitting ? (
                <Loader size="sm" />
              ) : (
                <>
                  {isEditing ? (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      Save Changes
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      </svg>
                      Create Task
                    </>
                  )}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
