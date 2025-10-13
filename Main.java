import java.util.*;


abstract class Task {
    protected String name;
    public Task(String name) { this.name = name; }
    public abstract void showDetails();
}


class RecurringTask extends Task {
    private String[] days;
    public RecurringTask(String name, String[] days) {
        super(name);
        this.days = days;
    }
    @Override
    public void showDetails() {
        System.out.println("Recurring Task: " + name + " on " + String.join(", ", days));
    }
}

class OneTimeTask extends Task {
    private String date;
    public OneTimeTask(String name, String date) {
        super(name);
        this.date = date;
    }
    @Override
    public void showDetails() {
        System.out.println("One-Time Task: " + name + " on " + date);
    }
}

// ----- Creator -----
abstract class TaskFactory {
    public abstract Task createTask(String name, Object info);
}

class RecurringTaskFactory extends TaskFactory {
    @Override
    public Task createTask(String name, Object info) {
        return new RecurringTask(name, (String[]) info);
    }
}

class OneTimeTaskFactory extends TaskFactory {
    @Override
    public Task createTask(String name, Object info) {
        return new OneTimeTask(name, (String) info);
    }
}


public class Main {
    public static void main(String[] args) {
        TaskFactory recurringFactory = new RecurringTaskFactory();
        TaskFactory oneTimeFactory = new OneTimeTaskFactory();

        Task gym = recurringFactory.createTask("Gym", new String[]{"Tuesday", "Thursday"});
        Task doctor = oneTimeFactory.createTask("Doctor Appointment", "2025-10-15");

        gym.showDetails();
        doctor.showDetails();
    }
}
