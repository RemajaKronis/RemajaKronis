import React from "react";
import { Calendar, Edit2, Trash2, CheckCircle, Circle, Clock, AlertCircle } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent } from "./ui/card";
import { formatDistanceToNow, format, isPast } from "date-fns";

const TaskItem = ({ task, onEdit, onDelete, onToggleStatus }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case "Done":
        return <CheckCircle className="w-5 h-5 text-emerald-600" />;
      case "In Progress":
        return <Clock className="w-5 h-5 text-blue-600" />;
      default:
        return <Circle className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Done":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "In Progress":
        return "bg-blue-100 text-blue-700 border-blue-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "High":
        return "bg-red-100 text-red-700 border-red-200";
      case "Medium":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "Low":
        return "bg-green-100 text-green-700 border-green-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case "Work":
        return "bg-purple-100 text-purple-700 border-purple-200";
      case "Personal":
        return "bg-indigo-100 text-indigo-700 border-indigo-200";
      case "Health":
        return "bg-teal-100 text-teal-700 border-teal-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const isOverdue = task.due_date && isPast(new Date(task.due_date)) && task.status !== "Done";

  return (
    <Card className={`transition-all duration-200 hover:shadow-md border ${
      task.status === "Done" ? "bg-slate-50/50" : "bg-white"
    } ${isOverdue ? "border-red-200" : ""}`} data-testid={`task-item-${task.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            {/* Status Toggle Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onToggleStatus(task)}
              className="p-1 hover:bg-slate-100 rounded-full"
              data-testid={`toggle-status-${task.id}`}
            >
              {getStatusIcon(task.status)}
            </Button>

            <div className="flex-1 min-w-0">
              {/* Task Title */}
              <h3 className={`font-semibold text-slate-800 mb-2 ${
                task.status === "Done" ? "line-through text-slate-500" : ""
              }`} data-testid={`task-title-${task.id}`}>
                {task.title}
              </h3>

              {/* Task Description */}
              {task.description && (
                <p className={`text-sm text-slate-600 mb-3 ${
                  task.status === "Done" ? "line-through" : ""
                }`} data-testid={`task-description-${task.id}`}>
                  {task.description}
                </p>
              )}

              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge className={`text-xs font-medium ${getStatusColor(task.status)}`} data-testid={`task-status-${task.id}`}>
                  {task.status}
                </Badge>
                <Badge className={`text-xs font-medium ${getPriorityColor(task.priority)}`} data-testid={`task-priority-${task.id}`}>
                  {task.priority}
                </Badge>
                <Badge className={`text-xs font-medium ${getCategoryColor(task.category)}`} data-testid={`task-category-${task.id}`}>
                  {task.category}
                </Badge>
              </div>

              {/* Due Date */}
              {task.due_date && (
                <div className={`flex items-center text-sm ${
                  isOverdue ? "text-red-600" : "text-slate-500"
                }`} data-testid={`task-due-date-${task.id}`}>
                  {isOverdue && <AlertCircle className="w-4 h-4 mr-1" />}
                  <Calendar className="w-4 h-4 mr-1" />
                  <span>
                    {isOverdue ? "Overdue: " : "Due: "}
                    {format(new Date(task.due_date), "MMM d, yyyy")}
                    {!isOverdue && (
                      <span className="ml-1">
                        ({formatDistanceToNow(new Date(task.due_date), { addSuffix: true })})
                      </span>
                    )}
                  </span>
                </div>
              )}

              {/* Created Time */}
              <div className="flex items-center text-xs text-slate-400 mt-2">
                <span>
                  Created {formatDistanceToNow(new Date(task.created_at), { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-1 ml-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(task)}
              className="p-2 hover:bg-blue-50 text-slate-600 hover:text-blue-600"
              data-testid={`edit-task-${task.id}`}
            >
              <Edit2 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(task.id)}
              className="p-2 hover:bg-red-50 text-slate-600 hover:text-red-600"
              data-testid={`delete-task-${task.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TaskItem;