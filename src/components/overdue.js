import { isBefore, startOfToday } from "date-fns";
import { renderSimpleView } from "./taskrender.js";
import { appState, saveToLocalStorage } from "../assets/state.js";

export function renderOverdue() {
  const todayStart = startOfToday();

  const overDueTasks = appState.tasks.filter((task) => {
    return isBefore(task.dueDate, todayStart) && !task.completed;
  });

  const handleTaskDelete = (taskToDelete) => {
    if (confirm(`Are you sure you want to delete "${taskToDelete.title}"?`)) {
      appState.tasks = appState.tasks.filter((t) => t.id !== taskToDelete.id);
      saveToLocalStorage();
      renderOverdue();
    }
  };

  const handleStatusChange = () => {
    saveToLocalStorage();
    renderOverdue();
  };

  renderSimpleView(
    "Overdue Tasks",
    overDueTasks,
    handleStatusChange,
    handleTaskDelete,
    null,
  );
}
