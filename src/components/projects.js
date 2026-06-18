import { parseISO, format, isBefore, isToday, isAfter } from "date-fns";
import "../assets/styles/projects.css";
import { renderTaskList } from "./taskrender.js";
import { appState, saveToLocalStorage } from "../assets/state.js";

let activeTaskDialog;

function updateTaskProjectDropdown() {
  const selectEl = document.querySelector("#task-project-select");
  if (!selectEl) return;
  selectEl.textContent = "";
  appState.projects.forEach((proj) => {
    const option = document.createElement("option");
    option.value = proj;
    option.textContent = proj;
    if (proj === "General") option.selected = true;
    selectEl.appendChild(option);
  });
}

function createDialog(id, titleText, renderFieldsCallback, onSubmitCallback) {
  const existingDialog = document.querySelector(`#${id}`);
  if (existingDialog) {
    existingDialog.remove();
  }

  const dialog = document.createElement("dialog");
  dialog.id = id;
  dialog.classList.add("modal-dialog");

  const title = document.createElement("h3");
  title.textContent = titleText;
  const form = document.createElement("form");

  const fieldsContainer = document.createElement("div");
  fieldsContainer.classList.add("form-fields");

  renderFieldsCallback(fieldsContainer);

  const actionContainer = document.createElement("div");
  actionContainer.classList.add("form-actions");

  const cancelBtn = document.createElement("button");
  cancelBtn.classList.add("btn-cancel");
  cancelBtn.type = "button";
  cancelBtn.textContent = "Cancel";
  cancelBtn.addEventListener("click", () => dialog.close());

  const submitBtn = document.createElement("button");
  submitBtn.type = "submit";
  submitBtn.classList.add("btn-submit");
  submitBtn.textContent = "Save";

  actionContainer.append(cancelBtn, submitBtn);
  form.append(fieldsContainer, actionContainer);
  dialog.append(title, form);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    onSubmitCallback(data);
    form.reset();
    dialog.close();
  });

  document.body.appendChild(dialog);
  return dialog;
}

const renderProjectsFields = (container) => {
  const label = document.createElement("label");
  label.setAttribute("for", "proj-name");
  label.textContent = "Project Name";

  const input = document.createElement("input");
  input.type = "text";
  input.id = "proj-name";
  input.name = "projectName";
  input.placeholder = "e.g., Coding";
  input.required = true;
  container.append(label, input);
};

const renderTaskFields = (container) => {
  const titleLabel = document.createElement("label");
  titleLabel.setAttribute("for", "task-title");
  titleLabel.textContent = "Task Title";
  const titleInput = document.createElement("input");
  titleInput.type = "text";
  titleInput.id = "task-title";
  titleInput.name = "taskTitle";
  titleInput.placeholder = "What needs to be done?";
  titleInput.required = true;

  const descLabel = document.createElement("label");
  descLabel.setAttribute("for", "task-desc");
  descLabel.textContent = "Task Description (Optional)";
  const descTextArea = document.createElement("textarea");
  descTextArea.id = "task-desc";
  descTextArea.name = "taskDescription";
  descTextArea.placeholder = "Add details or notes...";
  descTextArea.rows = 3;

  const priorityLabel = document.createElement("label");
  priorityLabel.setAttribute("for", "task-priority");
  priorityLabel.textContent = "Priority";
  const prioritySelect = document.createElement("select");
  prioritySelect.id = "task-priority";
  prioritySelect.name = "taskPriority";

  ["low", "medium", "high"].forEach((priority) => {
    const option = document.createElement("option");
    option.value = priority;
    option.textContent = priority.charAt(0).toUpperCase() + priority.slice(1);
    if (priority === "medium") option.selected = true;
    prioritySelect.appendChild(option);
  });

  const dateLabel = document.createElement("label");
  dateLabel.setAttribute("for", "task-date");
  dateLabel.textContent = "Due Date";
  const dateInput = document.createElement("input");
  dateInput.type = "date";
  dateInput.id = "task-date";
  dateInput.name = "taskDueDate";
  dateInput.required = true;

  const projectLabel = document.createElement("label");
  projectLabel.setAttribute("for", "task-project-select");
  projectLabel.textContent = "Assign to Project";
  const projectSelect = document.createElement("select");
  projectSelect.id = "task-project-select";
  projectSelect.name = "assignedProject";

  container.append(
    titleLabel,
    titleInput,
    descLabel,
    descTextArea,
    priorityLabel,
    prioritySelect,
    dateLabel,
    dateInput,
    projectLabel,
    projectSelect,
  );
};

function defaultDOM() {
  const content = document.querySelector("#content");
  if (!content) return;
  content.textContent = "";

  const projectDialog = createDialog(
    "projectDialog",
    "Add New Project",
    renderProjectsFields,
    (data) => {
      if (!data.projectName) return;
      appState.projects.push(data.projectName);
      updateTaskProjectDropdown();
      saveToLocalStorage();
      renderProjectList();
    },
  );

  activeTaskDialog = createDialog(
    "taskDialog",
    "Add New Task",
    renderTaskFields,
    (data) => {
      if (!data.taskDueDate) return;
      const parsedDate = parseISO(data.taskDueDate);

      const uuid =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : Date.now().toString();

      const newTaskObj = {
        id: uuid,
        title: data.taskTitle,
        description: data.taskDescription || "",
        priority: data.taskPriority,
        project: data.assignedProject,
        dueDate: parsedDate,
        completed: false,
      };
      appState.tasks.push(newTaskObj);
      saveToLocalStorage();
      renderProjectList();
    },
  );

  const projectHeader = document.createElement("section");
  projectHeader.classList.add("projectHeader");

  const newProjectBtn = document.createElement("button");
  newProjectBtn.classList.add("project-btn");
  newProjectBtn.textContent = "+ Project";
  newProjectBtn.addEventListener("click", () => {
    projectDialog.showModal();
  });

  const newTaskBtn = document.createElement("button");
  newTaskBtn.classList.add("task-btn");
  newTaskBtn.textContent = "+ Task";
  newTaskBtn.addEventListener("click", () => {
    updateTaskProjectDropdown();
    activeTaskDialog.showModal();
  });

  projectHeader.append(newProjectBtn, newTaskBtn);
  content.appendChild(projectHeader);
}

const handleTaskDelete = (taskToDelete) => {
  if (confirm(`Are you sure you want to delete "${taskToDelete.title}"?`)) {
    appState.tasks = appState.tasks.filter((t) => t.id !== taskToDelete.id);
    saveToLocalStorage();
    renderProjectList();
  }
};

const handleTaskEdit = (taskToEdit) => {
  if (!activeTaskDialog) return;

  updateTaskProjectDropdown();
  activeTaskDialog.showModal();

  // 1. Populate all existing task fields
  document.querySelector("#task-title").value = taskToEdit.title;
  document.querySelector("#task-desc").value = taskToEdit.description;
  document.querySelector("#task-priority").value = taskToEdit.priority;
  document.querySelector("#task-project-select").value = taskToEdit.project;

  if (taskToEdit.dueDate) {
    document.querySelector("#task-date").value = format(
      taskToEdit.dueDate,
      "yyyy-MM-dd",
    );
  }

  const form = activeTaskDialog.querySelector("form");

  form.onsubmit = (e) => {
    e.preventDefault();

    taskToEdit.title = document.querySelector("#task-title").value;
    taskToEdit.description = document.querySelector("#task-desc").value;
    taskToEdit.priority = document.querySelector("#task-priority").value;
    taskToEdit.project = document.querySelector("#task-project-select").value;

    const inputDate = document.querySelector("#task-date").value;
    if (inputDate) taskToEdit.dueDate = parseISO(inputDate);

    saveToLocalStorage();
    activeTaskDialog.close();

    defaultDOM();
    renderProjectList();
  };
};

function renderProjectList() {
  const contentEl = document.querySelector("#content");
  if (!contentEl) return;

  let projectsContainer = document.querySelector(".projects-container");
  if (!projectsContainer) {
    projectsContainer = document.createElement("div");
    projectsContainer.classList.add("projects-container");
    contentEl.appendChild(projectsContainer);
  } else {
    projectsContainer.textContent = "";
  }

  const handleTaskStatusChange = () => {
    saveToLocalStorage();
    renderProjectList();
  };

  appState.projects.forEach((project) => {
    const details = document.createElement("details");
    details.classList.add("project-panel");
    details.open = true;

    const summary = document.createElement("summary");
    summary.classList.add("project-summary");

    const headerLeft = document.createElement("div");
    headerLeft.classList.add("project-header-left");

    const chevron = document.createElement("span");
    chevron.classList.add("chevron");
    chevron.textContent = "▸";

    const projectTitle = document.createElement("h3");
    projectTitle.classList.add("project-title");
    projectTitle.textContent = project;

    headerLeft.append(chevron, projectTitle);

    const projectTasks = appState.tasks.filter(
      (task) => task.project === project,
    );

    const taskCount = document.createElement("span");
    taskCount.classList.add("task-count");
    taskCount.textContent = `${projectTasks.length} ${projectTasks.length === 1 ? "Task" : "Tasks"}`;

    summary.append(headerLeft, taskCount);

    const taskListContainer = document.createElement("div");
    taskListContainer.classList.add("project-task-list");

    renderTaskList(
      projectTasks,
      taskListContainer,
      handleTaskStatusChange,
      handleTaskDelete,
      handleTaskEdit,
    );

    details.append(summary, taskListContainer);
    projectsContainer.appendChild(details);
  });
}

export function renderProjects() {
  defaultDOM();
  renderProjectList();
}
