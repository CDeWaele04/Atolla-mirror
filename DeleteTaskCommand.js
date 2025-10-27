import Command from "./Command.js";
import TaskService from "./TaskService.js";

class DeleteTaskCommand extends Command {
  constructor(taskId, taskService) {
    super();
    this.taskId = taskId;
    this.taskService = taskService;
    this.backupTask = null;
  }

  execute() {
    const task = this.taskService.tasks.find(t => t.id === this.taskId);
    if (task) {
      this.backupTask = task;
      this.taskService.deleteTask(this.taskId);
    } else {
      console.log("Task not found.");
    }
  }

  undo() {
    if (this.backupTask) {
      this.taskService.addTask(this.backupTask);
      console.log("Undo: task added back.");
    } else {
      console.log("Nothing to undo.");
    }
  }
}

const service = new TaskService();
service.showTasks();
const cmd = new DeleteTaskCommand(2, service);
cmd.execute();
service.showTasks();
cmd.undo();
service.showTasks();

export default DeleteTaskCommand;
