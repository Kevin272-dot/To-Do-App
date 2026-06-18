export function saveToLocalStorage() {
  localStorage.setItem("todoAppState", JSON.stringify(appState));
}

function loadFromLocalStorage() {
  const savedData = localStorage.getItem("todoAppState");
  if (savedData) {
    try {
      const parsedData = JSON.parse(savedData);
      if (parsedData && Array.isArray(parsedData.tasks)) {
        parsedData.tasks.forEach((task) => {
          if (task.dueDate) {
            task.dueDate = new Date(task.dueDate);
          }
        });
      }
      return parsedData;
    } catch (e) {
      console.error("Error reading localStorage data:", e);
    }
  }
  return {
    projects: ["General"],
    tasks: [],
  };
}

export const appState = loadFromLocalStorage();
