import React from "react";
import { Todo } from "../../types/todo";
import { useLanguage } from "../../hooks/useTranslation";

interface TodoCardProps {
  todo: Todo;
  onToggleComplete: (todo: Todo) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
}

const TodoCard: React.FC<TodoCardProps> = ({ 
  todo, 
  onToggleComplete, 
  onEdit, 
  onDelete 
}) => {
  const { t } = useLanguage();
  
  return (
    <div className={`bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow ${
      todo.isDone 
        ? 'border-2 border-green-500' 
        : 'border border-gray-200'
    }`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          <button
            onClick={() => onToggleComplete(todo)}
            className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
              todo.isDone
                ? 'bg-green-500 border-green-500 text-white'
                : 'border-gray-300 hover:border-green-400'
            }`}
          >
            {todo.isDone && (
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </button>

          <div className="flex-1 min-w-0">
            <h3 className={`text-lg font-medium ${
              todo.isDone ? 'line-through text-gray-500' : 'text-gray-900'
            }`}>
              {todo.label}
            </h3>
            {todo.description && (
              <p className={`mt-1 text-sm ${
                todo.isDone ? 'line-through text-gray-400' : 'text-gray-600'
              }`}>
                {todo.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex space-x-2 ml-4">
            <button
              onClick={() => onEdit(todo)}
              className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
              title={t('edit_todo')}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
              </svg>
            </button>
            <button
              onClick={() => onDelete(todo)}
              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
              title={t('delete_todo')}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
              </svg>
            </button>
        </div>
      </div>
    </div>
  );
};

export default TodoCard;