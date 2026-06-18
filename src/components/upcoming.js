import { isAfter, startOfToday } from "date-fns";
import { renderSimpleView } from "./taskrender.js";
import { appState, saveToLocalStorage } from "../assets/state.js";

export function renderUpcoming() {
  const todayStart = startOfToday();

  const upcomingTasks = appState.tasks.filter((task) => {
    return isAfter(task.dueDate, todayStart) && !task.completed;
  });

  const handleTaskDelete = (taskToDelete) => {
    if (confirm(`Are you sure you want to delete "${taskToDelete.title}"?`)) {
      appState.tasks = appState.tasks.filter((t) => t.id !== taskToDelete.id);
      saveToLocalStorage();
      renderUpcoming();
    }
  };

  const handleStatusChange = () => {
    saveToLocalStorage();
    renderUpcoming();
  };

  renderSimpleView(
    "Upcoming Tasks",
    upcomingTasks,
    handleStatusChange,
    handleTaskDelete,
    null,
  );
}
