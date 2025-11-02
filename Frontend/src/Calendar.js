import React, { useEffect, useState } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";

import { getTasks } from "./api"; // new API call to fetch tasks

const localizer = momentLocalizer(moment);

export default function TaskCalendar() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    async function fetchTasks() {
      const token = localStorage.getItem("token");
      const res = await getTasks(token);
      const formatted = res.map(task => ({
        id: task.id,
        title: task.title,
        start: new Date(task.start_time),
        end: new Date(task.end_time || task.start_time)
      }));
      setTasks(formatted);
    }
    fetchTasks();
  }, []);

  return (
    <div style={{ height: 600, margin: "50px" }}>
      <Calendar
        localizer={localizer}
        events={tasks}
        startAccessor="start"
        endAccessor="end"
        style={{ height: "100%" }}
      />
    </div>
  );
}