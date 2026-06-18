import "./styles/home.css";
import "./styles/dates.css";
import { renderProjects as projects } from "../components/projects.js";
import { renderToday as today } from "../components/today.js";
import { renderUpcoming as upcoming } from "../components/upcoming.js";
import { renderOverdue as overDue } from "../components/overdue.js";
document.addEventListener("DOMContentLoaded", () => {
  projects();
  const projectSection = document.querySelector(".projects");
  projectSection.addEventListener("click", () => {
    projects();
  });
  const todaySection = document.querySelector(".today");
  todaySection.addEventListener("click", () => {
    today();
  });
  const upcomingSection = document.querySelector(".upcoming");
  upcomingSection.addEventListener("click", () => {
    upcoming();
  });

  const overDueSection = document.querySelector(".overdue");
  overDueSection.addEventListener("click", () => {
    overDue();
  });
});
