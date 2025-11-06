import React, { useState, useEffect } from "react";
import { Todo, TodoRequest } from "../../types/todo";
import {
  ClipboardDocumentListIcon,
  DocumentTextIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";
import CreateForm from "../ui/forms/CreateForm";
import FormTextarea from "../ui/elements/FormTextarea";
import InputText from "../ui/forms/inputs/InputText";
import ButtonWrapper from "../ui/wrappers/ButtonWrapper";
import CancelButton from "../ui/buttons/CancelButton";
import SubmitButton from "../ui/buttons/SubmitButton";
import { useLanguage } from "../../hooks/useTranslation";

interface TodoDetailModalProps {
  todo: Todo | null;
  onClose: () => void;
  onTodoSave: (todoId: string, todoData: TodoRequest) => void;
  onToggleComplete: (todo: Todo) => void;
}

const DetailModal: React.FC<TodoDetailModalProps> = ({ 
  todo, 
  onClose, 
  onTodoSave, 
  onToggleComplete 
}) => {
  const { t } = useLanguage();
  const [editedTodo, setEditedTodo] = useState(todo);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setEditedTodo(todo);
  }, [todo]);

  if (!todo) return null;

  const handleSaveTodo = () => {
    if (!editedTodo) return;

    setIsSaving(true);

    const todoRequest: TodoRequest = {
      label: editedTodo.label,
      description: editedTodo.description,
      isDone: editedTodo.isDone
    };

    onTodoSave(todo.id, todoRequest);
    setIsSaving(false);
  };

  const handleToggleComplete = () => {
    onToggleComplete(todo);
    onClose();
  };

  return (
    <CreateForm
      open={!!todo}
      onClose={onClose}
      title={editedTodo?.label || t('editing_todo')}
      subtitle={`${t('editing_todo')} • ${todo.isDone ? t('todo_completed') : t('pending')}`}
      icon={<ClipboardDocumentListIcon />}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full ${todo.isDone ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
            <span className="text-gray-700 font-medium">
              {todo.isDone ? t('todo_completed') : t('pending')}
            </span>
          </div>
          <button
            onClick={handleToggleComplete}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
              todo.isDone 
                ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' 
                : 'bg-green-100 text-green-700 hover:bg-green-200'
            }`}
          >
            <CheckCircleIcon className="h-4 w-4" />
            <span>{todo.isDone ? t('mark_incomplete') : t('mark_complete')}</span>
          </button>
        </div>
        <InputText
          label={t('title')}
          icon={<ClipboardDocumentListIcon />}
          value={editedTodo?.label || ''}
          onChange={(value) => setEditedTodo(prev => prev ? {...prev, label: value} : null)}
          placeholder={t('todo_title_placeholder')}
        />
        <FormTextarea
          label={t('description')}
          icon={<DocumentTextIcon />}
          value={editedTodo?.description || ''}
          onChange={(value) => setEditedTodo(prev => prev ? {...prev, description: value} : null)}
          placeholder={t('enter_todo_description')}
          rows={4}
        />
        <ButtonWrapper>
          <CancelButton onClick={onClose} disabled={isSaving} />
          <SubmitButton onClick={handleSaveTodo} disabled={isSaving}
            text={isSaving ? t('saving') : t('save_changes')}
          />
        </ButtonWrapper>
      </div>
    </CreateForm>
  );
};

export default DetailModal;