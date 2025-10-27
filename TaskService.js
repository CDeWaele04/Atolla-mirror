class TaskService {
  constructor() {
    this.tasks = [
      { id: 1, name: "Homework" },
      { id: 2, name: "Study" },
      { id: 3, name: "Exercise" }
    ];
  }

  showTasks() {
    console.log("Current Tasks:", this.tasks);
  }

  deleteTask(taskId) {
    this.tasks = this.tasks.filter(t => t.id !== taskId);
    console.log(`Task with id ${taskId} deleted.`);
  }

  addTask(task) {
    this.tasks.push(task);
    console.log(`Task with id ${task.id} added back.`);
  }
}
export default TaskService;
