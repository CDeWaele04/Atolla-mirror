import React, { useEffect, useState } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import Modal from "react-modal";
import "react-big-calendar/lib/css/react-big-calendar.css";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "./api";

const localizer = momentLocalizer(moment);

Modal.setAppElement("#root"); // for accessibility

export default function TaskCalendar() {
  const [tasks, setTasks] = useState([]);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);

  const token = localStorage.getItem("token");

  // Fetch tasks from backend
  const fetchTasks = async () => {
    const data = await getTasks(token);
    const formatted = data.map((task) => ({
      id: task.id,
      title: task.title,
      start: new Date(task.start_time),
      end: new Date(task.end_time || task.start_time),
      rollover: task.rollover,
      description: task.description,
    }));
    setTasks(formatted);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Open modal to create/edit task
  const openModal = (task = null) => {
    setCurrentTask(task);
    setModalIsOpen(true);
  };

  const closeModal = () => {
    setCurrentTask(null);
    setModalIsOpen(false);
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const taskData = {
      title: form.title.value,
      description: form.description.value,
      start_time: form.start_time.value,
      end_time: form.end_time.value,
      rollover: form.rollover.checked,
    };

    if (currentTask) {
      await updateTask(token, currentTask.id, taskData);
    } else {
      await createTask(token, taskData);
    }
    closeModal();
    fetchTasks();
  };

  // Handle delete
  const handleDelete = async () => {
    if (currentTask) {
      await deleteTask(token, currentTask.id);
      closeModal();
      fetchTasks();
    }
  };

  return (
    <div style={{ height: "700px", margin: "50px" }}>
      <button onClick={() => openModal()} style={{ marginBottom: "10px" }}>
        + Add Task
      </button>

      <Calendar
        localizer={localizer}
        events={tasks}
        startAccessor="start"
        endAccessor="end"
        style={{ height: "100%" }}
        onSelectEvent={(event) => openModal(event)}
      />

      <Modal
        isOpen={modalIsOpen}
        onRequestClose={closeModal}
        contentLabel="Task Modal"
      >
        <h2>{currentTask ? "Edit Task" : "Create Task"}</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Title:
            <input
              name="title"
              defaultValue={currentTask?.title || ""}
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
          <label>
            Rollover:
            <input
              type="checkbox"
              name="rollover"
              defaultChecked={currentTask?.rollover || false}
            />
          </label>
          <br />
          <button type="submit">{currentTask ? "Update" : "Create"}</button>
          {currentTask && (
            <button type="button" onClick={handleDelete}>
              Delete
            </button>
          )}
          <button type="button" onClick={closeModal}>
            Cancel
          </button>
        </form>
      </Modal>
    </div>
  );
}