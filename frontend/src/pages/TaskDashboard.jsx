import React, { useState, useEffect } from "react";
import axios from "axios";
import { Plus, Filter, Calendar, CheckCircle, Circle, Clock } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { toast } from "sonner";
import TaskForm from "../components/TaskForm";
import TaskItem from "../components/TaskItem";
import { formatDistanceToNow } from "date-fns";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TaskDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);

  // Fetch tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/tasks`);
      setTasks(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      toast.error("Failed to fetch tasks");
      setLoading(false);
    }
  };

  // Filter tasks
  useEffect(() => {
    let filtered = [...tasks];

    // Filter by status (tab)
    if (activeTab !== "all") {
      filtered = filtered.filter(task => {
        switch (activeTab) {
          case "todo":
            return task.status === "To Do";
          case "progress":
            return task.status === "In Progress";
          case "done":
            return task.status === "Done";
          default:
            return true;
        }
      });
    }

    // Filter by category
    if (filterCategory !== "All") {
      filtered = filtered.filter(task => task.category === filterCategory);
    }

    // Filter by priority
    if (filterPriority !== "All") {
      filtered = filtered.filter(task => task.priority === filterPriority);
    }

    setFilteredTasks(filtered);
  }, [tasks, activeTab, filterCategory, filterPriority]);

  // Create task
  const handleCreateTask = async (taskData) => {
    try {
      const response = await axios.post(`${API}/tasks`, taskData);
      setTasks([...tasks, response.data]);
      setIsCreateModalOpen(false);
      toast.success("Task created successfully!");
    } catch (error) {
      console.error("Error creating task:", error);
      toast.error("Failed to create task");
    }
  };

  // Update task
  const handleUpdateTask = async (taskId, taskData) => {
    try {
      const response = await axios.put(`${API}/tasks/${taskId}`, taskData);
      setTasks(tasks.map(task => task.id === taskId ? response.data : task));
      setEditingTask(null);
      toast.success("Task updated successfully!");
    } catch (error) {
      console.error("Error updating task:", error);
      toast.error("Failed to update task");
    }
  };

  // Delete task
  const handleDeleteTask = async (taskId) => {
    try {
      await axios.delete(`${API}/tasks/${taskId}`);
      setTasks(tasks.filter(task => task.id !== taskId));
      toast.success("Task deleted successfully!");
    } catch (error) {
      console.error("Error deleting task:", error);
      toast.error("Failed to delete task");
    }
  };

  // Toggle task status
  const handleToggleStatus = async (task) => {
    const newStatus = task.status === "Done" ? "To Do" : 
                     task.status === "To Do" ? "In Progress" : "Done";
    await handleUpdateTask(task.id, { status: newStatus });
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Get task counts
  const todoCount = tasks.filter(task => task.status === "To Do").length;
  const progressCount = tasks.filter(task => task.status === "In Progress").length;
  const doneCount = tasks.filter(task => task.status === "Done").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-slate-800 mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                Task Manager
              </h1>
              <p className="text-slate-600">Organize your work and life with ease</p>
            </div>
            <Button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
              data-testid="create-task-btn"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-200">
              <CardContent className="flex items-center p-6">
                <div className="p-3 rounded-full bg-amber-100 mr-4">
                  <Circle className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-600">To Do</p>
                  <p className="text-2xl font-bold text-slate-800" data-testid="todo-count">{todoCount}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-200">
              <CardContent className="flex items-center p-6">
                <div className="p-3 rounded-full bg-blue-100 mr-4">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-600">In Progress</p>
                  <p className="text-2xl font-bold text-slate-800" data-testid="progress-count">{progressCount}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-200">
              <CardContent className="flex items-center p-6">
                <div className="p-3 rounded-full bg-emerald-100 mr-4">
                  <CheckCircle className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-600">Done</p>
                  <p className="text-2xl font-bold text-slate-800" data-testid="done-count">{doneCount}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-600" />
              <span className="text-sm text-slate-600 font-medium">Filters:</span>
            </div>
            
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-40 bg-white/60 backdrop-blur-sm" data-testid="category-filter">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent position="popper" sideOffset={5} className="z-50 bg-white">
                <SelectItem value="All">All Categories</SelectItem>
                <SelectItem value="Work">Work</SelectItem>
                <SelectItem value="Personal">Personal</SelectItem>
                <SelectItem value="Health">Health</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-40 bg-white/60 backdrop-blur-sm" data-testid="priority-filter">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent position="popper" sideOffset={5} className="z-50 bg-white">
                <SelectItem value="All">All Priorities</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Tasks Section */}
        <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="text-xl text-slate-800">Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-slate-100/50">
                <TabsTrigger value="all" className="data-[state=active]:bg-white" data-testid="all-tab">
                  All ({tasks.length})
                </TabsTrigger>
                <TabsTrigger value="todo" className="data-[state=active]:bg-white" data-testid="todo-tab">
                  To Do ({todoCount})
                </TabsTrigger>
                <TabsTrigger value="progress" className="data-[state=active]:bg-white" data-testid="progress-tab">
                  In Progress ({progressCount})
                </TabsTrigger>
                <TabsTrigger value="done" className="data-[state=active]:bg-white" data-testid="done-tab">
                  Done ({doneCount})
                </TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab} className="mt-6">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-2 text-slate-600">Loading tasks...</span>
                  </div>
                ) : filteredTasks.length === 0 ? (
                  <div className="text-center py-12" data-testid="no-tasks-message">
                    <Calendar className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-600 mb-2">No tasks found</h3>
                    <p className="text-slate-500 mb-4">
                      {activeTab === "all" ? "Get started by creating your first task!" : 
                       `No tasks in ${activeTab === "todo" ? "To Do" : activeTab === "progress" ? "In Progress" : "Done"} status`}
                    </p>
                    <Button
                      onClick={() => setIsCreateModalOpen(true)}
                      variant="outline"
                      className="hover:bg-blue-50"
                      data-testid="create-first-task-btn"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Task
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3" data-testid="tasks-list">
                    {filteredTasks.map((task) => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onEdit={setEditingTask}
                        onDelete={handleDeleteTask}
                        onToggleStatus={handleToggleStatus}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit Task Modal */}
      <TaskForm
        isOpen={isCreateModalOpen || editingTask !== null}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={editingTask ? 
          (data) => handleUpdateTask(editingTask.id, data) : 
          handleCreateTask
        }
        initialData={editingTask}
        title={editingTask ? "Edit Task" : "Create New Task"}
      />
    </div>
  );
};

export default TaskDashboard;