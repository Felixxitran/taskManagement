import { useNavigate } from 'react-router-dom';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const navigate = useNavigate();
  const taskCount = project._count?.tasks || 0;

  const handleClick = () => {
    navigate(`/projects/${project.id}`);
  };

  const formattedDate = new Date(project.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div
      onClick={handleClick}
      className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 p-6 cursor-pointer border border-gray-100 hover:border-indigo-200"
    >
      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
        {project.title}
      </h3>

      {project.description && (
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {project.description}
        </p>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
            <span className="text-indigo-600 font-semibold text-sm">
              {taskCount}
            </span>
          </div>
          <span className="text-sm text-gray-600">
            {taskCount === 1 ? 'task' : 'tasks'}
          </span>
        </div>
        <span className="text-xs text-gray-400">{formattedDate}</span>
      </div>
    </div>
  );
}
