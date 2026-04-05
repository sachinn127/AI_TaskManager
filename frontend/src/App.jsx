import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle, Circle, Brain, User, Briefcase } from 'lucide-react';

const API_URL = 'http://localhost:8000';

export default function AITaskManager() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', description: '', project_id: '', assigned_to: '' });
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('tasks');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tasksRes, projectsRes, usersRes] = await Promise.all([
        fetch(`${API_URL}/tasks`),
        fetch(`${API_URL}/projects`),
        fetch(`${API_URL}/users`)
      ]);
      setTasks(await tasksRes.json());
      setProjects(await projectsRes.json());
      setUsers(await usersRes.json());
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const createTask = async () => {
    if (!newTask.title || !newTask.description) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask)
      });
      const task = await response.json();
      setTasks([...tasks, task]);
      setNewTask({ title: '', description: '', project_id: '', assigned_to: '' });
    } catch (error) {
      console.error('Error creating task:', error);
    }
    setLoading(false);
  };

  const createProject = async () => {
    if (!newProject.name) return;
    try {
      const response = await fetch(`${API_URL}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProject)
      });
      const project = await response.json();
      setProjects([...projects, project]);
      setNewProject({ name: '', description: '' });
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };

  const toggleTask = async (taskId, completed) => {
    try {
      await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed })
      });
      setTasks(tasks.map(t => t.id === taskId ? { ...t, completed: !completed } : t));
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await fetch(`${API_URL}/tasks/${taskId}`, { method: 'DELETE' });
      setTasks(tasks.filter(t => t.id !== taskId));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'text-red-600 bg-red-50',
      medium: 'text-yellow-600 bg-yellow-50',
      low: 'text-green-600 bg-green-50'
    };
    return colors[priority] || 'text-gray-600 bg-gray-50';
  };

  const getSentimentColor = (sentiment) => {
    const colors = {
      positive: 'text-green-600',
      negative: 'text-red-600',
      neutral: 'text-gray-600'
    };
    return colors[sentiment] || 'text-gray-600';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-3 mb-8">
            <Brain className="w-10 h-10 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-800">AI Task Manager</h1>
          </div>

          <div className="flex gap-4 mb-6 border-b">
            <button
              onClick={() => setActiveTab('tasks')}
              className={`pb-3 px-4 font-semibold transition ${
                activeTab === 'tasks'
                  ? 'border-b-2 border-indigo-600 text-indigo-600'
                  : 'text-gray-600 hover:text-indigo-600'
              }`}
            >
              Tasks
            </button>
            <button
              onClick={() => setActiveTab('projects')}
              className={`pb-3 px-4 font-semibold transition ${
                activeTab === 'projects'
                  ? 'border-b-2 border-indigo-600 text-indigo-600'
                  : 'text-gray-600 hover:text-indigo-600'
              }`}
            >
              Projects
            </button>
          </div>

          {activeTab === 'tasks' ? (
            <div>
              <div className="bg-indigo-50 rounded-lg p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Create New Task</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Task title"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
                  />
                  <select
                    value={newTask.project_id}
                    onChange={(e) => setNewTask({ ...newTask, project_id: e.target.value })}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
                  >
                    <option value="">Select Project (Optional)</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <textarea
                  placeholder="Task description (AI will analyze sentiment & set priority)"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none mb-4"
                  rows="3"
                />
                <div className="flex gap-4">
                  <select
                    value={newTask.assigned_to}
                    onChange={(e) => setNewTask({ ...newTask, assigned_to: e.target.value })}
                    className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
                  >
                    <option value="">Assign to (Optional)</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                  <button
                    onClick={createTask}
                    disabled={loading}
                    className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition flex items-center gap-2 disabled:opacity-50"
                  >
                    <Plus className="w-5 h-5" />
                    {loading ? 'Analyzing...' : 'Create Task'}
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Tasks ({tasks.length})</h2>
                {tasks.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No tasks yet. Create one above!</p>
                ) : (
                  tasks.map(task => (
                    <div
                      key={task.id}
                      className="bg-white border-2 rounded-lg p-5 hover:shadow-md transition"
                    >
                      <div className="flex items-start gap-4">
                        <button
                          onClick={() => toggleTask(task.id, task.completed)}
                          className="mt-1"
                        >
                          {task.completed ? (
                            <CheckCircle className="w-6 h-6 text-green-600" />
                          ) : (
                            <Circle className="w-6 h-6 text-gray-400" />
                          )}
                        </button>
                        <div className="flex-1">
                          <h3 className={`text-lg font-semibold ${task.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                            {task.title}
                          </h3>
                          <p className="text-gray-600 mt-1">{task.description}</p>
                          <div className="flex flex-wrap gap-2 mt-3">
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getPriorityColor(task.priority)}`}>
                              {task.priority} priority
                            </span>
                            {task.sentiment && (
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold bg-gray-100 ${getSentimentColor(task.sentiment)}`}>
                                {task.sentiment} sentiment
                              </span>
                            )}
                            {task.project_name && (
                              <span className="px-3 py-1 rounded-full text-sm font-semibold bg-purple-50 text-purple-600 flex items-center gap-1">
                                <Briefcase className="w-3 h-3" />
                                {task.project_name}
                              </span>
                            )}
                            {task.assigned_name && (
                              <span className="px-3 py-1 rounded-full text-sm font-semibold bg-blue-50 text-blue-600 flex items-center gap-1">
                                <User className="w-3 h-3" />
                                {task.assigned_name}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="text-red-500 hover:text-red-700 transition"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className="bg-purple-50 rounded-lg p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Create New Project</h2>
                <div className="flex gap-4">
                  <input
                    type="text"
                    placeholder="Project name"
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Description (optional)"
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 outline-none"
                  />
                  <button
                    onClick={createProject}
                    className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition flex items-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Create
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map(project => (
                  <div key={project.id} className="bg-white border-2 rounded-lg p-5">
                    <h3 className="text-xl font-bold text-gray-800">{project.name}</h3>
                    {project.description && (
                      <p className="text-gray-600 mt-2">{project.description}</p>
                    )}
                    <div className="mt-3 text-sm text-gray-500">
                      {tasks.filter(t => t.project_id === project.id).length} tasks
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}