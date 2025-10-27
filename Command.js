class Command {
  execute() {
    console.log("Execute should be defined in subclass");
  }
  undo() {
    console.log("Undo should be defined in subclass");
  }
}
export default Command;
