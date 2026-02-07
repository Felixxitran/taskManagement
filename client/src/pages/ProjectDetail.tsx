import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Project, Task } from '../types';
import * as api from '../api/client';
import { TaskCard } from '../components/TaskCard';
import { TaskForm } from '../components/TaskForm';
import { ProjectForm } from '../components/ProjectForm';

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const projectId = id ? parseInt(id) : 0;

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingProject, setEditingProject] = useState(false);

  useEffect(() => {
    loadProjectData();
  }, [projectId]);

  const loadProjectData = async () => {
    try {
      setLoading(true);
      setError('');
      const [projectData, tasksData] = await Promise.all([
        api.getProject(projectId),
        api.getTasksByProject(projectId),
      ]);
      setProject(projectData);
      setTasks(tasksData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (
    title: string,
    description: string,
    priority: 'low' | 'medium' | 'high',
    status?: 'todo' | 'in_progress' | 'done',
    dueDate?: string
  ) => {
    try {
      const newTask = await api.createTask(
        title,
        projectId,
        description,
        status,
        priority,
        dueDate
      );
      setTasks([...tasks, newTask]);
      setShowTaskForm(false);
    } catch (err) {
      throw err;
    }
  };

  const handleUpdateTask = async (
    title: string,
    description: string,
    priority: 'low' | 'medium' | 'high',
    status?: 'todo' | 'in_progress' | 'done',
    dueDate?: string
  ) => {
    if (!editingTask) return;

    try {
      const updated = await api.updateTask(
        editingTask.id,
        title,
        description,
        status,
        priority,
        dueDate
      );
      setTasks(tasks.map((t) => (t.id === editingTask.id ? updated : t)));
      setEditingTask(null);
    } catch (err) {
      throw err;
    }
  };

  const handleTaskUpdated = (updatedTask: Task) => {
    setTasks(tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  };

  const handleTaskDeleted = (taskId: number) => {
    setTasks(tasks.filter((t) => t.id !== taskId));
  };

  const handleUpdateProject = async (title: string, description: string) => {
    try {
      const updated = await api.updateProject(projectId, title, description);
      setProject(updated);
      setEditingProject(false);
    } catch (err) {
      throw err;
    }
  };

  const handleDeleteProject = async () => {
    if (
      !window.confirm(
        'Are you sure you want to delete this project? This action cannot be undone.'
      )
    ) {
      return;
    }

    try {
      await api.deleteProject(projectId);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Project not found
            </h1>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const todoTasks = tasks.filter((t) => t.status === 'todo');
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');
  const doneTasks = tasks.filter((t) => t.status === 'done');

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium mb-6 transition-colors"
        >
          ← Back to Projects
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {project.title}
              </h1>
              {project.description && (
                <p className="text-gray-600">{project.description}</p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setEditingProject(true)}
                className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg font-medium hover:bg-indigo-100 transition-colors"
              >
                Edit
              </button>
              <button
                onClick={handleDeleteProject}
                className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-medium hover:bg-red-100 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>

          <div className="flex gap-4 text-sm text-gray-600">
            <span>Created: {new Date(project.createdAt).toLocaleDateString()}</span>
            <span>Tasks: {tasks.length}</span>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6">
          <button
            onClick={() => setShowTaskForm(true)}
            className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-lg font-medium hover:shadow-lg transition-shadow"
          >
            Add Task
          </button>
        </div>

        {showTaskForm && !editingTask && (
          <TaskForm
            onSubmit={handleCreateTask}
            onCancel={() => setShowTaskForm(false)}
          />
        )}

        {editingTask && (
          <div className="mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Edit Task
              </h3>
              <TaskForm
                task={editingTask}
                isEditing={true}
                onSubmit={handleUpdateTask}
                onCancel={() => setEditingTask(null)}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">To Do</h2>
              <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                {todoTasks.length}
              </span>
            </div>
            <div className="space-y-2">
              {todoTasks.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">
                  No tasks yet
                </p>
              ) : (
                todoTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onTaskUpdated={handleTaskUpdated}
                    onTaskDeleted={handleTaskDeleted}
                    onEditClick={setEditingTask}
                  />
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">In Progress</h2>
              <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                {inProgressTasks.length}
              </span>
            </div>
            <div className="space-y-2">
              {inProgressTasks.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">
                  No tasks yet
                </p>
              ) : (
                inProgressTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onTaskUpdated={handleTaskUpdated}
                    onTaskDeleted={handleTaskDeleted}
                    onEditClick={setEditingTask}
                  />
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Done</h2>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                {doneTasks.length}
              </span>
            </div>
            <div className="space-y-2">
              {doneTasks.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">
                  No tasks yet
                </p>
              ) : (
                doneTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onTaskUpdated={handleTaskUpdated}
                    onTaskDeleted={handleTaskDeleted}
                    onEditClick={setEditingTask}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {editingProject && (
        <ProjectForm
          project={project}
          onSubmit={handleUpdateProject}
          onCancel={() => setEditingProject(false)}
        />
      )}
    </div>
  );
}
