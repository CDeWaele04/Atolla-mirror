import React, { useEffect, useState, useCallback } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import Modal from "react-modal";
import "react-big-calendar/lib/css/react-big-calendar.css";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  searchTasks,
  completeTask,
  uncompleteTask,
} from "./api";

const localizer = momentLocalizer(moment);
Modal.setAppElement("#root");

export default function TaskCalendar() {
  const [tasks, setTasks] = useState([]);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentView, setCurrentView] = useState("month");

  const [searchTerm, setSearchTerm] = useState("");
  const [searchMessage, setSearchMessage] = useState("");
  const [searchSuccess, setSearchSuccess] = useState(null);

  const [statusMessage, setStatusMessage] = useState("");
  const [statusSuccess, setStatusSuccess] = useState(null);

  const [hideCompleted, setHideCompleted] = useState(false);

  // PRIORITY & COLOR
  const [priorityLevel, setPriorityLevel] = useState(null);
  const [taskColor, setTaskColor] = useState(null);

  const colorOptions = [
    { name: "red", hex: "#ff0000" },
    { name: "orange", hex: "#ff7f00" },
    { name: "yellow", hex: "#ffff00" },
    { name: "green", hex: "#00ff00" },
    { name: "blue", hex: "#0000ff" },
    { name: "indigo", hex: "#4b0082" },
    { name: "violet", hex: "#8f00ff" },
  ];

  const token = localStorage.getItem("token");

  // Show status boxes
  const showStatus = (msg, success = true) => {
    setStatusMessage(msg);
    setStatusSuccess(success);
    setTimeout(() => {
      setStatusMessage("");
      setStatusSuccess(null);
    }, 3000);
  };

  // Calendar event styling
  const eventStyleGetter = (event) => {
    // Completed override
    if (event.completed) {
      return {
        style: {
          backgroundColor: "#d3d3d3",
          color: "#555",
          textDecoration: "line-through",
          border: "1px solid #888",
        },
      };
    }

    // Apply custom color
    if (event.color) {
      return {
        style: {
          backgroundColor: event.color,
          color: "black",
          border: "1px solid #222",
        },
      };
    }

    return {};
  };

  // Fetch all tasks
  const fetchTasks = useCallback(async () => {
    const data = await getTasks(token);

    const formatted = data.map((task) => ({
      id: task.id,
      title:
        task.priority_level && task.priority_rank
          ? `${task.priority_rank}: ${task.title}`
          : task.title,
      rawTitle: task.title,
      priority_level: task.priority_level,
      priority_rank: task.priority_rank,
      color: task.color,
      start: new Date(task.start_time),
      end: new Date(task.end_time || task.start_time),
      rollover: task.rollover,
      completed: task.completed === 1,
      description: task.description,
    }));

    setTasks(formatted);
  }, [token]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const openModal = (task = null) => {
    setCurrentTask(task);
    setPriorityLevel(task?.priority_level || null);
    setTaskColor(task?.color || null);
    setModalIsOpen(true);
  };

  const closeModal = () => {
    setCurrentTask(null);
    setPriorityLevel(null);
    setTaskColor(null);
    setModalIsOpen(false);
  };

  // CREATE & UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;

    const taskData = {
      title: form.title.value,
      description: form.description.value,
      start_time: form.start_time.value,
      end_time: form.end_time.value,
      rollover: form.rollover.checked,
      priority_level: priorityLevel,
      color: taskColor,
    };

    try {
      if (currentTask) {
        await updateTask(token, currentTask.id, taskData);
        showStatus("Task updated!", true);
      } else {
        await createTask(token, taskData);
        showStatus("Task created!", true);
      }

      closeModal();
      fetchTasks();
    } catch (err) {
      console.error(err);
      showStatus("Error saving task.", false);
    }
  };

  // DELETE
  const handleDelete = async () => {
    try {
      await deleteTask(token, currentTask.id);
      showStatus("Task deleted!", true);
      closeModal();
      fetchTasks();
    } catch {
      showStatus("Error deleting task.", false);
    }
  };

  // COMPLETE
  const handleComplete = async () => {
    try {
      await completeTask(token, currentTask.id);
      showStatus("Task completed!", true);
      closeModal();
      fetchTasks();
    } catch {
      showStatus("Error completing task.", false);
    }
  };

  // UNCOMPLETE
  const handleUncomplete = async () => {
    try {
      await uncompleteTask(token, currentTask.id);
      showStatus("Task marked incomplete!", true);
      closeModal();
      fetchTasks();
    } catch {
      showStatus("Error uncompleting task.", false);
    }
  };

  // SEARCH
  const handleSearch = async () => {
    const term = searchTerm.trim();
    if (term.length < 2) {
      setSearchMessage("Enter at least 2 characters.");
      setSearchSuccess(false);
      return;
    }

    const results = await searchTasks(token, term);

    const formatted = results.map((task) => ({
      id: task.id,
      title:
        task.priority_level && task.priority_rank
          ? `${task.priority_rank}: ${task.title}`
          : task.title,
      start: new Date(task.start_time),
      end: new Date(task.end_time || task.start_time),
      description: task.description,
      completed: task.completed === 1,
      color: task.color,
    }));

    setTasks(formatted);

    if (formatted.length > 0) {
      const first = formatted[0];
      const when = moment(first.start).format("MMMM Do YYYY, h:mm A");
      setSearchMessage(
        `Found ${formatted.length} task(s). First occurs on: ${when}`
      );
      setSearchSuccess(true);
    } else {
      setSearchMessage("No tasks found.");
      setSearchSuccess(false);
    }
  };

  return (
    <div style={{ height: "700px", margin: "50px" }}>

      {/* ADD TASK */}
      <button onClick={() => openModal()} style={{ marginBottom: "10px" }}>
        + Add Task
      </button>

      {/* SEARCH BAR */}
      <div style={{ marginBottom: "10px" }}>
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: "8px",
            width: "200px",
            marginRight: "10px",
          }}
        />
        <button onClick={handleSearch} style={{ padding: "8px 12px" }}>
          Search
        </button>
      </div>

      {/* HIDE COMPLETED */}
      <button
        onClick={() => setHideCompleted(!hideCompleted)}
        style={{
          padding: "8px 12px",
          marginBottom: "10px",
          cursor: "pointer",
        }}
      >
        {hideCompleted ? "Show Completed Tasks" : "Hide Completed Tasks"}
      </button>

      {/* SEARCH / STATUS MESSAGES */}
      {searchSuccess !== null && (
        <div
          style={{
            backgroundColor: searchSuccess ? "#d4edda" : "#f8d7da",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "5px",
            width: "350px",
          }}
        >
          {searchMessage}
        </div>
      )}

      {statusSuccess !== null && (
        <div
          style={{
            backgroundColor: statusSuccess ? "#d4edda" : "#f8d7da",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "5px",
            width: "350px",
          }}
        >
          {statusMessage}
        </div>
      )}

      {/* CALENDAR */}
      <Calendar
        localizer={localizer}
        events={hideCompleted ? tasks.filter((t) => !t.completed) : tasks}
        startAccessor="start"
        endAccessor="end"
        eventPropGetter={eventStyleGetter}
        views={["month", "week", "day", "agenda"]}
        date={currentDate}
        view={currentView}
        onNavigate={setCurrentDate}
        onView={setCurrentView}
        style={{ height: "100%" }}
        onSelectEvent={(event) => openModal(event)}
      />

      {/* MODAL */}
      <Modal isOpen={modalIsOpen} onRequestClose={closeModal}>
        <h2>{currentTask ? "Edit Task" : "Create Task"}</h2>

        <form onSubmit={handleSubmit}>
          <label>
            Title:
            <input
              name="title"
              defaultValue={currentTask?.rawTitle || ""}
              required
            />
          </label>
          <br />

          <label>
            Description:
            <textarea
              name="description"
              defaultValue={currentTask?.description || ""}
            />
          </label>
          <br />

          <label>
            Start Time:
            <input
              type="datetime-local"
              name="start_time"
              defaultValue={
                currentTask
                  ? moment(currentTask.start).format("YYYY-MM-DDTHH:mm")
                  : ""
              }
              required
            />
          </label>
          <br />

          <label>
            End Time:
            <input
              type="datetime-local"
              name="end_time"
              defaultValue={
                currentTask?.end
                  ? moment(currentTask.end).format("YYYY-MM-DDTHH:mm")
                  : ""
              }
            />
          </label>
          <br />

          {/* 🔥 ROLLOVER CHECKBOX (RESTORED) */}
          <label>
            Rollover:
            <input
              type="checkbox"
              name="rollover"
              defaultChecked={currentTask?.rollover || false}
            />
          </label>
          <br />

          {/* PRIORITY SELECTOR */}
          <label>Priority:</label>
          <div style={{ marginBottom: "10px" }}>
            {["highest", "high", "medium", "low", null].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setPriorityLevel(lvl)}
                style={{
                  margin: "5px",
                  padding: "5px 10px",
                  backgroundColor:
                    priorityLevel === lvl ? "#d4edda" : "#f0f0f0",
                  border: "1px solid #aaa",
                  cursor: "pointer",
                }}
              >
                {lvl === null ? "None" : lvl.charAt(0).toUpperCase() + lvl.slice(1)}
              </button>
            ))}
          </div>

          {/* COLOR PICKER — Square Swatches */}
          <label>Color:</label>
          <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
            {colorOptions.map((c) => (
              <div
                key={c.name}
                onClick={() => setTaskColor(c.hex)}
                style={{
                  width: "32px",
                  height: "32px",
                  backgroundColor: c.hex,
                  border:
                    taskColor === c.hex ? "3px solid black" : "1px solid #444",
                  cursor: "pointer",
                }}
              ></div>
            ))}
          </div>

          <button type="submit">
            {currentTask ? "Update" : "Create"}
          </button>

          {currentTask && (
            <>
              <button type="button" onClick={handleDelete}>
                Delete
              </button>

              {!currentTask.completed && (
                <button type="button" onClick={handleComplete}>
                  Mark Complete
                </button>
              )}

              {currentTask.completed && (
                <button type="button" onClick={handleUncomplete}>
                  Mark Incomplete
                </button>
              )}
            </>
          )}

          <button type="button" onClick={closeModal}>
            Cancel
          </button>
        </form>
      </Modal>
    </div>
  );
}