import React, { useState } from 'react';
import { Task } from '../types';
import * as api from '../api/client';

interface TaskCardProps {
  task: Task;
  onTaskUpdated: (updatedTask: Task) => void;
  onTaskDeleted: (taskId: number) => void;
  onEditClick: (task: Task) => void;
}

export function TaskCard({
  task,
  onTaskUpdated,
  onTaskDeleted,
  onEditClick,
}: TaskCardProps) {
  const [statusChanging, setStatusChanging] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const priorityColors = {
    high: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-l-red-500' },
    medium: { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-l-yellow-500' },
    low: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-l-green-500' },
  };

  const statusLabels = {
    todo: 'To Do',
    in_progress: 'In Progress',
    done: 'Done',
  };

  const colors = priorityColors[task.priority];

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as 'todo' | 'in_progress' | 'done';
    try {
      setStatusChanging(true);
      const updated = await api.updateTask(task.id, undefined, undefined, newStatus);
      onTaskUpdated(updated);
    } catch (error) {
      alert('Failed to update task status');
    } finally {
      setStatusChanging(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      setDeleting(true);
      await api.deleteTask(task.id);
      onTaskDeleted(task.id);
    } catch (error) {
      alert('Failed to delete task');
    } finally {
      setDeleting(false);
    }
  };

  const formattedDueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div
      className={`bg-white rounded-lg border-l-4 ${colors.border} shadow-sm hover:shadow-md transition-shadow p-4 mb-3`}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-semibold text-gray-900 flex-1 pr-2">{task.title}</h4>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text} whitespace-nowrap`}>
          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
        </span>
      </div>

      {task.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{task.description}</p>
      )}

      <div className="flex items-center gap-2 mb-3">
        <select
          value={task.status}
          onChange={handleStatusChange}
          disabled={statusChanging || deleting}
          className="text-xs px-2 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        >
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        {formattedDueDate && (
          <span className="text-xs text-gray-500">Due: {formattedDueDate}</span>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onEditClick(task)}
          disabled={deleting}
          className="text-xs px-3 py-1 text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors disabled:opacity-50"
        >
          Edit
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-xs px-3 py-1 text-red-600 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
        >
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </div>
  );
}
