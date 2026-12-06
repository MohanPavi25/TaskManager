import React, { useCallback, useMemo, useState } from "react";
import {
  CalendarIcon,
  Filter,
  House,
  Icon,
  Plus,
} from "lucide-react";
import {
  WRAPPER,
  HEADER,
  ADD_BUTTON,
  STATS_GRID,
  STATS,
  STAT_CARD,
  ICON_WRAPPER,
  VALUE_CLASS,
  LABEL_CLASS,
  FILTER_LABELS,
  FILTER_WRAPPER,
  SELECT_CLASSES,
  FILTER_OPTIONS,
  TABS_WRAPPER,
  TAB_BASE,
  TAB_ACTIVE,
  TAB_INACTIVE,
  EMPTY_STATE,
} from "../assets/dummy";
import axios from 'axios';
import { useOutletContext } from "react-router-dom";
import TaskModal from "../components/TaskModal";
import TaskItem from "../components/TaskItem";

const API_BASE = "http://localhost:4000/api/tasks";

const Dashboard = () => {
  const { tasks, refershTaks } = useOutletContext();
  const [showModal, setShowModal] = useState(false);
  const [seleectedTask, setSelectedTask] = useState(null);
  const [filter, setFilter] = useState("all");

  const stats = useMemo(
    () => ({
      total: tasks.length,
      lowPriority: tasks.filter((t) => t.priority?.toLowerCase() === "low").length,
      mediumPriority: tasks.filter((t) => t.priority?.toLowerCase() === "medium").length,
      highPriority: tasks.filter((t) => t.priority?.toLowerCase() === "high").length,
      completed: tasks.filter((t) =>t.completed === true || t.completed === 1 ||
          (
            typeof t.completed === "string" &&
            t.completed.toLowerCase() === "yes"
          )).length
    }),
    [tasks]
  );

  //FILTER TASKS
  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) => {
        const dueData = new Date(task.dueData);
        const today = new Date();
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);
        switch (filter) {
          case "today":
            return dueData.toDateString() === today.toDateString();
          case "week":
            return dueData >= today && dueData <= nextWeek;
          case "high":
          case "medium":
          case "low":
            return task.priority?.toLowerCase() === filter;
          default:
            return true;
        }
      }),
    [tasks, filter]
  );

  //SAVING TASKS
  const handleTaskSave = useCallback(async(taskData)=>{
    try {
      if(taskData.id) await axios.put(`${API_BASE}/${taskData.id}/gp`,taskData)
      refershTaks()
      setShowModal(false)
      setSelectedTask(null)
    } catch (error) {
      console.log("Error saving tasks:",error)
    }
  },[refershTaks])

  return (
    <div className={WRAPPER}>
      {/* HEADER */}
      <div className={HEADER}>
        <div className=" min-w-0">
          <h1 className="text-xl md:text-3x1 font-bold text-gray-800 flex items-center gap-2">
            <House className="text-purple-500 w-5 h-5 md:w-6 md:h-6 shrink-0" />
            <span className="truncate">Task Overview</span>
          </h1>
          <p className="text-sm text-gray-400 mt-1 ml-7 truncate">
            Manage your Tasks Efficiently
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className={ADD_BUTTON}>
          <Plus size={18} />
          Add New Task
        </button>
      </div>

      {/*STATS*/}
      <div className={STATS_GRID}>
        {STATS.map(
          ({
            key,
            label,
            icon: Icon,
            iconColor,
            borderColor = "border-purple-100",
            valueKey,
            textColor,
            gradient,
          }) => (
            <div key={key} className={`${STAT_CARD} ${borderColor}`}>
              <div className="flex items-center gap-2 md:gap-3">
                <div className={`${ICON_WRAPPER} ${iconColor}`}>
                  <Icon className="w-4 h-4 md:w-5 md:h-5" />
                </div>

                <div className="min-w-0">
                  <p
                    className={`${VALUE_CLASS} ${
                      gradient
                        ? "bg-gradient-to-r from-fuchsia-500 to-purple-500 bg-clip-text text-transparent"
                        : textColor
                    }`}
                  >
                    {stats[valueKey]}
                  </p>
                  <p className={LABEL_CLASS}> {label}</p>
                </div>
              </div>
            </div>
          )
        )}
      </div>

      {/*CONTENTS*/}
      <div className="space-y-6">
        {/*FILTER*/}
        <div className={FILTER_WRAPPER}>
          <div className="flex items-center gap-2 min-w-0">
            <Filter className="w-5 h-5 text-purple-500 shrink-0" />
            <h2 className="text-base md:text-lg font-semibold text-gray-500 truncate">
              {FILTER_LABELS[filter]}
            </h2>
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className={SELECT_CLASSES}
          >
            {FILTER_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt.charAt(0).toUpperCase() + opt.slice(1)}
              </option>
            ))}
          </select>

          <div className={TABS_WRAPPER}>
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt}
                onClick={() => setFilter(opt)}
                className={`${TAB_BASE} ${
                  filter === opt ? TAB_ACTIVE : TAB_INACTIVE
                }`}
              >
                {opt.charAt(0).toUpperCase() + opt.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/*TASK LIST*/}
        <div className="space-y-4">
          {filteredTasks.length === 0 ? (
            <div className={EMPTY_STATE.wrapper}>
              <div className={EMPTY_STATE.iconWrapper}>
                <CalendarIcon className="w-8 h-8 text-purple-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                NO TASKS FOUND
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                {filter === "all"
                  ? "Create your first task to get started"
                  : "No tasks match this filter"}
              </p>
              <button
                onClick={() => setShowModal(true)}
                className={EMPTY_STATE.btn}
              >
                ADD NEW TASKS
              </button>
            </div>
          ) : (
            filteredTasks.map((task => <TaskItem key={task._id || task.id} task={task}
              onRefersh={refershTaks} showCompleteCheckbox onEdit={()=>{setSelectedTask(task); setShowModal(true)}}
            />))
          )}
        </div>

      {/*ADD TEASK DESKTOP*/}  
      <div onClick={()=>setShowModal(true)} className="hidden md:flex items-center justify-center p-4 border-2 
      border-dashed border-purple-600 rounded-xl hover:border-purple-500 bg-purple-50/50 cursor-pointer transition-colors">
        <Plus className="w-5 h-5 text-purple-400 mr-2"/>
        <span className="text-gray-400 font-medium">Add New Task</span>
      </div>
      </div>

      {/*MODAL*/}
          <TaskModal isOpen={showModal || !!seleectedTask} onClose={()=>{setShowModal(false); setSelectedTask(null)}}
            taskToEdit={seleectedTask} onSave={handleTaskSave}/>
    </div>
  );
};

export default Dashboard;
