import { format } from "date-fns";
export function createTaskCard(task, onStatusChange, onDeleteTask, onEditTask) {
  const taskCard = document.createElement("div");
  taskCard.classList.add("task-card", `priority-${task.priority}`);
  if (task.completed) taskCard.classList.add("completed");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.classList.add("task-checkbox");
  checkbox.checked = task.completed;
  const taskCardContent = document.createElement("div");
  taskCardContent.classList.add("task-card-content");

  const taskTitle = document.createElement("h4");
  taskTitle.classList.add("task-card-title");
  taskTitle.textContent = task.title;
  taskCardContent.appendChild(taskTitle);

  if (task.description) {
    const taskDesc = document.createElement("p");
    taskDesc.classList.add("task-card-desc");
    taskDesc.textContent = task.description;
    taskCardContent.appendChild(taskDesc);
  }
  const taskCardMeta = document.createElement("div");
  taskCardMeta.classList.add("task-card-meta");

  const priorityBadge = document.createElement("span");
  priorityBadge.classList.add("priority-badge");
  priorityBadge.textContent = task.priority.toUpperCase();
  taskCardMeta.appendChild(priorityBadge);

  if (task.dueDate) {
    const taskDate = document.createElement("span");
    taskDate.classList.add("task-date");
    taskDate.textContent = format(task.dueDate, "MMM dd, yyyy");
    taskCardMeta.appendChild(taskDate);
  }
  taskCardContent.appendChild(taskCardMeta);
  const actionsContainer = document.createElement("div");
  actionsContainer.classList.add("task-actions");

  const editBtn = document.createElement("button");
  editBtn.classList.add("action-btn", "edit-btn");
  editBtn.title = "Edit Task";
  editBtn.textContent = "✎";
  editBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (onEditTask) onEditTask(task);
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("action-btn", "delete-btn");
  deleteBtn.title = "Delete Task";
  deleteBtn.textContent = "🗑";
  deleteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (onDeleteTask) onDeleteTask(task);
  });

  actionsContainer.append(editBtn, deleteBtn);
  taskCard.append(checkbox, taskCardContent, actionsContainer);

  checkbox.addEventListener("change", () => {
    task.completed = checkbox.checked;
    taskCard.classList.toggle("completed", task.completed);
    if (onStatusChange) onStatusChange(task);
  });

  return taskCard;
}

export function renderTaskList(
  tasks,
  containerElement,
  onStatusChange,
  onDeleteTask,
  onEditTask,
) {
  containerElement.textContent = "";

  if (tasks.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.classList.add("empty-task-message");
    emptyState.textContent = "No tasks found here.";
    containerElement.appendChild(emptyState);
    return;
  }

  tasks.forEach((task) => {
    const card = createTaskCard(task, onStatusChange, onDeleteTask, onEditTask);
    containerElement.appendChild(card);
  });
}

export function renderSimpleView(
  titleText,
  filteredTasks,
  onStatusChange,
  onDeleteTask,
  onEditTask,
) {
  const contentEl = document.querySelector("#content");
  if (!contentEl) return;
  contentEl.textContent = "";

  const viewContainer = document.createElement("div");
  viewContainer.classList.add("projects-container");

  const viewHeader = document.createElement("h2");
  viewHeader.classList.add("view-title");
  viewHeader.textContent = titleText;

  const listWrapper = document.createElement("div");
  listWrapper.classList.add("project-task-list");

  renderTaskList(
    filteredTasks,
    listWrapper,
    onStatusChange,
    onDeleteTask,
    onEditTask,
  );

  viewContainer.append(viewHeader, listWrapper);
  contentEl.appendChild(viewContainer);
}
