import { useState, useEffect, useCallback } from 'react';
import { API_URL, MESSAGES } from '../utils/constants';
import type { Task, TaskFormData, UseTasksReturn } from '../types';

export function useTasks(): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Validação
  const validateTask = (taskData: TaskFormData): boolean => {
    if (!taskData.title.trim()) {
      setError(MESSAGES.ERROR_EMPTY_TITLE);
      return false;
    }

    return true;
  };

  // Controle de submissão
  const handleSubmit = async (callback: () => Promise<boolean>): Promise<boolean> => {
    setSubmitting(true);
    setError(null);

    try {
      return await callback();
    } catch (err) {
      setError(MESSAGES.ERROR_CONNECTION);
      console.error('Erro:', err);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  // Requisição de API
  const apiRequest = async (
    url: string,
    options?: RequestInit
  ): Promise<Response> => {
    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error('Erro de API');
    }

    return response;
  };

  // Função para carregar tarefas
  const fetchTasks = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest(API_URL);
      const data: Task[] = await response.json();
      setTasks(data);
    } catch (err) {
      setError(MESSAGES.ERROR_LOAD);
      console.error('Erro:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Função para criar nova tarefa
  const createTask = useCallback(
    async (taskData: TaskFormData): Promise<boolean> => {
      if (!validateTask(taskData)) {
        return false;
      }

      return handleSubmit(async () => {
        const response = await apiRequest(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...taskData,
            completed: false,
          }),
        });

        const newTask: Task = await response.json();

        setTasks((prev) => [...prev, newTask]);

        return true;
      });
    }, []);

  // Função para atualizar tarefa existente
  const updateTask = useCallback(
    async (id: number, taskData: TaskFormData): Promise<boolean> => {
      if (!validateTask(taskData)) {
        return false;
      }

      return handleSubmit(async () => {
        const response = await apiRequest(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      });

        const updatedTask: Task = await response.json();

        setTasks((prev) => 
          prev.map((task) => task.id === id ? updatedTask : task)
        );

        return true;
      });
    }, []);

  // Função para alternar status da tarefa
  const toggleTask = useCallback(
    async (id: number): Promise<void> => {
      try {
        const response = await apiRequest(
          `${API_URL}/${id}/toggle`,
          {
            method: 'PATCH',
          }
        );

        const updatedTask: Task = await response.json();

        // Atualização otimista
        setTasks((prev) =>
          prev.map((task) =>
            task.id === id ? updatedTask : task
          )
        );
      } catch (err) {
        setError(MESSAGES.ERROR_UPDATE);
        console.error('Erro:', err);
      }
    }, []);

  // Função para deletar tarefa
  const deleteTask = useCallback(
    async (id: number): Promise<void> => {
      try {
        await apiRequest(`${API_URL}/${id}`, {
          method: 'DELETE',
        });

        // Atualização otimista
        setTasks((prev) =>
          prev.filter((task) => task.id !== id)
        );
      } catch (err) {
        setError(MESSAGES.ERROR_DELETE);
        console.error('Erro:', err);
      }
    }, []);

  // Carregar tarefas ao inicializar
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return {
    tasks,
    loading,
    error,
    submitting,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
    fetchTasks,
  };
}