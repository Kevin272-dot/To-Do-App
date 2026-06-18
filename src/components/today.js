import { isToday } from "date-fns";
import { renderSimpleView } from "./taskrender.js";
import { appState, saveToLocalStorage } from "../assets/state.js";

export function renderToday() {
  const todayTasks = appState.tasks.filter(
    (task) => isToday(task.dueDate) && !task.completed,
  );

  renderSimpleView("Today's Tasks", todayTasks, () => {
    saveToLocalStorage();
    renderToday();
  });
}
