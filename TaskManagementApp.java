import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

// Component
interface Task {
    String getTitle();
    void setTitle(String title);
    void display();
}

// Leaf
class SimpleTask implements Task {
    private String title;

    public SimpleTask(String title) {
        this.title = title;
    }

    @Override
    public String getTitle() {
        return title;
    }

    @Override
    public void setTitle(String title) {
        this.title = title;
    }

    @Override
    public void display() {
        System.out.println("  - Simple Task: " + title);
    }
}

// Composite
class TaskList implements Task {
    private String title;
    private List<Task> tasks;

    public TaskList(String title) {
        this.title = title;
        this.tasks = new ArrayList<>();
    }

    @Override
    public String getTitle() {
        return title;
    }

    @Override
    public void setTitle(String title) {
        this.title = title;
    }

    public void createTask(Task task) {
        tasks.add(task);
    }

    public void deleteTask(String title) {
        tasks.removeIf(t -> t.getTitle().equalsIgnoreCase(title));
    }

    public List<Task> getTasks() {  // getter so other classes can iterate safely
        return tasks;
    }

    @Override
    public void display() {
        System.out.println("Task List: " + title);
        for (Task task : tasks) {
            task.display();
        }
    }
}

// Client
public class TaskManagementApp {
    private static final Scanner scanner = new Scanner(System.in);
    private static final TaskList mainList = new TaskList("Main Task List");

    public static void main(String[] args) {
        boolean running = true;

        while (running) {
            System.out.println("\n===== Task Management App =====");
            System.out.println("1. Create Simple Task (in main list)");
            System.out.println("2. Create Task List (in main list)");
            System.out.println("3. Add Simple Task to a List");
            System.out.println("4. Delete Task from a List");
            System.out.println("5. Display All Tasks");
            System.out.println("6. Exit");
            System.out.print("Choose an option: ");

            int choice = getIntInput();

            switch (choice) {
                case 1 -> createSimpleTask();
                case 2 -> createTaskList();
                case 3 -> addTaskToList();
                case 4 -> deleteTaskFromList();
                case 5 -> mainList.display();
                case 6 -> {
                    System.out.println("Exiting... Goodbye!");
                    running = false;
                }
                default -> System.out.println("Invalid option. Try again!");
            }
        }
    }

    private static void createSimpleTask() {
        System.out.print("Enter task title: ");
        String title = scanner.nextLine().trim();
        if (!title.isEmpty()) {
            mainList.createTask(new SimpleTask(title));
            System.out.println("Simple task added to Main Task List!");
        } else {
            System.out.println("Empty title — task not created.");
        }
    }

    private static void createTaskList() {
        System.out.print("Enter list title: ");
        String title = scanner.nextLine().trim();
        if (!title.isEmpty()) {
            mainList.createTask(new TaskList(title));
            System.out.println("Task list \"" + title + "\" created in Main Task List!");
        } else {
            System.out.println("Empty title — list not created.");
        }
    }

    private static void addTaskToList() {
        System.out.print("Enter the list title to add a task into: ");
        String listTitle = scanner.nextLine().trim();
        TaskList list = findTaskList(mainList, listTitle);

        if (list != null) {
            System.out.print("Enter simple task title to add: ");
            String title = scanner.nextLine().trim();
            if (!title.isEmpty()) {
                list.createTask(new SimpleTask(title));
                System.out.println("Task added to \"" + listTitle + "\"!");
            } else {
                System.out.println("Empty title — task not created.");
            }
        } else {
            System.out.println("List not found.");
        }
    }

    private static void deleteTaskFromList() {
        System.out.print("Enter the list title to delete from: ");
        String listTitle = scanner.nextLine().trim();
        TaskList list = findTaskList(mainList, listTitle);

        if (list != null) {
            System.out.print("Enter the task title to delete: ");
            String taskTitle = scanner.nextLine().trim();
            if (!taskTitle.isEmpty()) {
                list.deleteTask(taskTitle);
                System.out.println("Delete operation attempted (case-insensitive).");
            } else {
                System.out.println("Empty title — nothing deleted.");
            }
        } else {
            System.out.println("List not found.");
        }
    }

    // Recursively search for a TaskList by title (case-insensitive)
    private static TaskList findTaskList(TaskList parent, String title) {
        if (parent == null) return null;
        if (parent.getTitle().equalsIgnoreCase(title)) {
            return parent;
        }

        for (Task t : parent.getTasks()) {
            if (t instanceof TaskList) {
                TaskList list = (TaskList) t;
                TaskList found = findTaskList(list, title);
                if (found != null) return found;
            }
        }
        return null;
    }

    // Safe integer input
    private static int getIntInput() {
        String line = scanner.nextLine().trim();
        try {
            return Integer.parseInt(line);
        } catch (NumberFormatException e) {
            return -1;
        }
    }
}