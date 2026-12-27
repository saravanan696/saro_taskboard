(() => {
  "use strict";

  const STORAGE_KEY = "taskboard-state-v1";
  const icons = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    checklist: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.2 1.2L7 4.8M3.5 12l1.2 1.2L7 10.8M3.5 18l1.2 1.2L7 16.8"/>',
    progress: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "circle-check": '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "arrow-right": '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    "chevron-down": '<path d="m7 10 5 5 5-5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    edit: '<path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3"/>'
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.grid}</svg>`;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const uid = () => window.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const shiftDate = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };

  const makeInitialState = () => ({
    projects: [
      { id: "proj-orbit", name: "Website redesign", description: "A fresh look for the next chapter.", color: "#8571e8", deadline: shiftDate(18) },
      { id: "proj-launch", name: "Product launch", description: "Getting something lovely out the door.", color: "#e7a45e", deadline: shiftDate(29) },
      { id: "proj-content", name: "Content calendar", description: "Good ideas, right on schedule.", color: "#64ae8a", deadline: shiftDate(12) },
      { id: "proj-personal", name: "Personal", description: "A few things just for me.", color: "#6e9bd7", deadline: shiftDate(35) }
    ],
    tasks: [
      { id: "task-1", projectId: "proj-orbit", title: "Finalize homepage wireframes", description: "Review the updated desktop and mobile layouts with the team.", priority: "high", dueDate: shiftDate(1), status: "progress", assignee: "JD" },
      { id: "task-2", projectId: "proj-orbit", title: "Gather inspiration & references", description: "Collect visual references for the refreshed brand direction.", priority: "medium", dueDate: shiftDate(-1), status: "todo", assignee: "JD" },
      { id: "task-3", projectId: "proj-orbit", title: "Audit current website", description: "Note the pages that need the most attention.", priority: "low", dueDate: shiftDate(-3), status: "done", assignee: "JD", completedAt: Date.now() - 172800000 },
      { id: "task-4", projectId: "proj-launch", title: "Write launch announcement", description: "Draft an announcement that sounds like us.", priority: "high", dueDate: shiftDate(3), status: "todo", assignee: "JD" },
      { id: "task-5", projectId: "proj-launch", title: "Prepare product demo", description: "Put together a short walkthrough for launch day.", priority: "medium", dueDate: shiftDate(5), status: "progress", assignee: "JD" },
      { id: "task-6", projectId: "proj-content", title: "Plan next month’s posts", description: "Sketch out themes and a realistic posting cadence.", priority: "medium", dueDate: shiftDate(2), status: "progress", assignee: "JD" },
      { id: "task-7", projectId: "proj-content", title: "Review newsletter draft", description: "One last read-through before it goes out.", priority: "low", dueDate: shiftDate(0), status: "done", assignee: "JD", completedAt: Date.now() - 86400000 },
      { id: "task-8", projectId: "proj-personal", title: "Book a little time to recharge", description: "Make room in the calendar for a proper break.", priority: "low", dueDate: shiftDate(7), status: "todo", assignee: "JD" }
    ]
  });

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return makeInitialState();
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.tasks)) throw new Error("Saved data has an unexpected shape.");
      return {
        projects: parsed.projects.filter((project) => project && typeof project.id === "string" && typeof project.name === "string"),
        tasks: parsed.tasks.filter((task) => task && typeof task.id === "string" && typeof task.title === "string")
      };
    } catch (error) {
      console.error("Could not load TaskBoard data.", error);
      return makeInitialState();
    }
  }

  let state = loadState();
  let currentView = "overview";
  let selectedProjectId = null;
  let editingId = null;
  let modalKind = null;
  let toastTimer;
  let projectLimit = 3;
  let taskSearch = "";

  const columns = [
    { id: "todo", label: "To do" },
    { id: "progress", label: "In progress" },
    { id: "done", label: "Completed" }
  ];
  const getProject = (id) => state.projects.find((project) => project.id === id);
  const activeTasks = () => selectedProjectId ? state.tasks.filter((task) => task.projectId === selectedProjectId) : state.tasks;
  const escapeAttribute = escapeHtml;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Could not save TaskBoard data.", error);
      showToast("Your changes couldn’t be saved in this browser.");
    }
  }

  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function formatDate(value, options = { month: "short", day: "numeric" }) {
    if (!value) return "No due date";
    const date = new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) return "No due date";
    return new Intl.DateTimeFormat("en", options).format(date);
  }

  function isOverdue(task) {
    return task.status !== "done" && Boolean(task.dueDate) && task.dueDate < shiftDate(0);
  }

  function renderIcons() {
    $$("[data-icon]").forEach((element) => { element.innerHTML = icon(element.dataset.icon); });
  }

  function renderSummary() {
    const total = state.tasks.length;
    const done = state.tasks.filter((task) => task.status === "done").length;
    const progress = state.tasks.filter((task) => task.status === "progress").length;
    const overdue = state.tasks.filter(isOverdue).length;
    $("#stat-total").textContent = total;
    $("#stat-progress").textContent = progress;
    $("#stat-completed").textContent = done;
    $("#stat-overdue").textContent = overdue;
    $("#my-task-count").textContent = state.tasks.filter((task) => task.status !== "done").length;
    const weekStart = Date.now() - 7 * 86400000;
    const weeklyDone = state.tasks.filter((task) => task.status === "done" && task.completedAt && task.completedAt >= weekStart).length;
    $("#weekly-progress").textContent = `${weeklyDone} ${weeklyDone === 1 ? "task" : "tasks"} completed this week`;
    $(".note-progress i").style.width = `${Math.min(100, Math.max(12, weeklyDone * 18))}%`;
  }

  function renderSidebar() {
    $("#project-list").innerHTML = state.projects.map((project) => {
      const count = state.tasks.filter((task) => task.projectId === project.id && task.status !== "done").length;
      const active = selectedProjectId === project.id;
      return `<button type="button" class="project-link${active ? " active" : ""}" data-project="${escapeAttribute(project.id)}"><span class="project-color" style="background:${escapeAttribute(project.color)}"></span><span>${escapeHtml(project.name)}</span><span class="project-count">${count}</span></button>`;
    }).join("");
    $$(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.view === currentView));
  }

  function renderProjects() {
    const projects = state.projects;
    const shown = projects.slice(0, projectLimit);
    $("#projects-grid").innerHTML = shown.length ? shown.map((project) => {
      const projectTasks = state.tasks.filter((task) => task.projectId === project.id);
      const completed = projectTasks.filter((task) => task.status === "done").length;
      const percent = projectTasks.length ? Math.round((completed / projectTasks.length) * 100) : 0;
      const selected = project.id === selectedProjectId;
      return `<article class="project-card${selected ? " selected" : ""}">
        <div class="project-card-top"><div class="project-card-title"><span class="project-color" style="background:${escapeAttribute(project.color)}"></span><button class="project-card-select" type="button" data-project="${escapeAttribute(project.id)}">${escapeHtml(project.name)}</button></div>
          <div class="card-actions"><button class="icon-button card-more" type="button" data-action="edit-project" data-id="${escapeAttribute(project.id)}" aria-label="Edit ${escapeAttribute(project.name)}" title="Edit project">${icon("edit")}</button><button class="icon-button card-more delete-action" type="button" data-action="delete-project" data-id="${escapeAttribute(project.id)}" aria-label="Delete ${escapeAttribute(project.name)}" title="Delete project">${icon("trash")}</button></div>
        </div>
        <p class="project-card-desc">${escapeHtml(project.description || "A little progress, every day.")}</p>
        <div class="project-progress-meta"><span>${completed} of ${projectTasks.length} tasks complete</span><strong>${percent}%</strong></div>
        <div class="progress-track"><span style="width:${percent}%;--progress-color:${escapeAttribute(project.color)}"></span></div>
        <div class="project-card-bottom"><div class="avatar-stack"><span class="mini-avatar">JD</span><span class="mini-avatar">AL</span></div><span class="due-date">${icon("calendar")}${project.deadline ? escapeHtml(formatDate(project.deadline)) : "No deadline"}</span></div>
      </article>`;
    }).join("") : `<div class="empty-projects"><p>No projects yet. Create one to get started.</p><button class="button button-primary" type="button" data-action="new-project">${icon("plus")}New project</button></div>`;
    const viewAllButton = $('[data-action="all-projects"]');
    viewAllButton.hidden = projects.length <= 3 || projectLimit >= projects.length;
    viewAllButton.innerHTML = projectLimit >= projects.length ? `Show less ${icon("chevron-down")}` : `View all ${icon("arrow-right")}`;
  }

  function getVisibleTasks() {
    const status = $("#status-filter").value;
    const priority = $("#priority-filter").value;
    const query = taskSearch.trim().toLocaleLowerCase();
    return activeTasks().filter((task) => {
      const matchesStatus = status === "all" || task.status === status;
      const matchesPriority = priority === "all" || task.priority === priority;
      const projectName = getProject(task.projectId)?.name || "";
      const matchesSearch = !query || `${task.title} ${task.description || ""} ${projectName}`.toLocaleLowerCase().includes(query);
      return matchesStatus && matchesPriority && matchesSearch;
    });
  }

  function renderTaskCard(task) {
    const project = getProject(task.projectId);
    const overdue = isOverdue(task);
    const priority = ["high", "medium", "low"].includes(task.priority) ? task.priority : "medium";
    return `<article class="task-card">
      <div class="task-card-top"><h3 class="task-title">${escapeHtml(task.title)}</h3><div class="card-actions"><button class="icon-button task-menu" type="button" data-action="edit-task" data-id="${escapeAttribute(task.id)}" aria-label="Edit ${escapeAttribute(task.title)}" title="Edit task">${icon("edit")}</button><button class="icon-button task-menu delete-action" type="button" data-action="delete-task" data-id="${escapeAttribute(task.id)}" aria-label="Delete ${escapeAttribute(task.title)}" title="Delete task">${icon("trash")}</button></div></div>
      <p class="task-desc">${escapeHtml(task.description || "No description added.")}</p>
      <div class="task-tags"><span class="priority priority-${priority}">${priority[0].toUpperCase()}${priority.slice(1)}</span>${!selectedProjectId && project ? `<span class="project-tag">${escapeHtml(project.name)}</span>` : ""}</div>
      <div class="task-card-footer"><span class="task-date${overdue ? " overdue" : ""}">${icon("calendar")}${escapeHtml(formatDate(task.dueDate))}${overdue ? " · overdue" : ""}</span><span class="task-assignee" title="Jamie Davis">${escapeHtml(task.assignee || "JD")}</span></div>
    </article>`;
  }

  function renderBoard() {
    const filtered = getVisibleTasks();
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    $("#board-count").textContent = filtered.length;
    const projectName = selectedProjectId ? getProject(selectedProjectId)?.name : "";
    $("#breadcrumb-current").textContent = projectName || (currentView === "board" ? "My tasks" : "Overview");
    $("#board-title").textContent = projectName ? `${projectName} tasks` : currentView === "board" ? "My tasks" : "Your tasks";
    $("#board-description").textContent = projectName ? `Keep the little details moving in ${projectName}.` : currentView === "board" ? "Everything on your plate, all in one place." : "The little things that add up to big things.";
    $("#page-title").innerHTML = projectName ? `${escapeHtml(projectName)} <span class="wave">✳</span>` : currentView === "board" ? `Your tasks <span class="wave">✳</span>` : `${greeting}, Jamie <span class="wave">✳</span>`;
    $("#page-subtitle").textContent = projectName ? "A clear view of what’s done and what’s next." : currentView === "board" ? "Every open task, across all of your projects." : "A clear mind starts with a clear plan. Here’s your day at a glance.";
    $("#clear-filters").hidden = $("#status-filter").value === "all" && $("#priority-filter").value === "all" && !taskSearch;
    $("#task-board").innerHTML = columns.map((column) => {
      const tasks = filtered.filter((task) => task.status === column.id);
      return `<section class="board-column" aria-label="${column.label}">
        <header class="column-heading"><div class="column-label"><span class="column-dot ${column.id}"></span>${column.label}<span class="column-count">${tasks.length}</span></div><button class="icon-button column-add" type="button" data-action="new-task" data-status="${column.id}" aria-label="Add task to ${column.label}" title="Add task">${icon("plus")}</button></header>
        <div class="task-list">${tasks.length ? tasks.map(renderTaskCard).join("") : `<div class="empty-column">${taskSearch || $("#status-filter").value !== "all" || $("#priority-filter").value !== "all" ? "No matching tasks" : "Nothing here just yet"}</div>`}</div>
      </section>`;
    }).join("");
  }

  function render() {
    renderSummary();
    renderSidebar();
    renderProjects();
    renderBoard();
  }

  function field(label, name, value = "", type = "text", required = false, extra = "") {
    const safeValue = escapeAttribute(value);
    const requiredAttr = required ? " required" : "";
    return `<div class="field"><label for="field-${name}">${label}${required ? " *" : ""}</label><input id="field-${name}" name="${name}" type="${type}" value="${safeValue}"${requiredAttr}${extra}></div>`;
  }

  function openModal(kind, id = null, defaults = {}) {
    modalKind = kind;
    editingId = id;
    const existing = id ? (kind === "task" ? state.tasks.find((task) => task.id === id) : getProject(id)) : null;
    const item = existing || defaults;
    const isEditing = Boolean(existing);
    $("#modal-kicker").textContent = kind === "task" ? "MAKE IT HAPPEN" : "A PLACE FOR GOOD WORK";
    $("#modal-title").textContent = `${isEditing ? "Edit" : "Create"} ${kind === "task" ? "task" : "project"}`;
    $("#form-submit").textContent = `${isEditing ? "Save" : "Create"} ${kind === "task" ? "task" : "project"}`;
    $("#form-error").textContent = "";
    if (kind === "project") {
      $("#form-fields").innerHTML = `
        ${field("Project name", "name", item.name || "", "text", true, ' maxlength="60" placeholder="e.g. Website redesign"')}
        <div class="field"><label for="field-description">Description</label><textarea id="field-description" name="description" maxlength="180" placeholder="What are you working toward?">${escapeHtml(item.description || "")}</textarea></div>
        <div class="form-row">${field("Project color", "color", item.color || "#8571e8", "color", false)}${field("Target date", "deadline", item.deadline || "", "date")}</div>`;
    } else {
      const defaultProject = item.projectId || selectedProjectId || state.projects[0]?.id || "";
      const options = state.projects.map((project) => `<option value="${escapeAttribute(project.id)}"${project.id === defaultProject ? " selected" : ""}>${escapeHtml(project.name)}</option>`).join("");
      $("#form-fields").innerHTML = `
        ${field("Task title", "title", item.title || "", "text", true, ' maxlength="100" placeholder="What needs to get done?"')}
        <div class="field"><label for="field-description">Description</label><textarea id="field-description" name="description" maxlength="300" placeholder="Add a few helpful details...">${escapeHtml(item.description || "")}</textarea></div>
        <div class="form-row"><div class="field"><label for="field-projectId">Project *</label><select id="field-projectId" name="projectId" required>${options || '<option value="">Create a project first</option>'}</select></div>
          <div class="field"><label for="field-status">Status</label><select id="field-status" name="status"><option value="todo"${(item.status || defaults.status || "todo") === "todo" ? " selected" : ""}>To do</option><option value="progress"${(item.status || defaults.status) === "progress" ? " selected" : ""}>In progress</option><option value="done"${(item.status || defaults.status) === "done" ? " selected" : ""}>Completed</option></select></div></div>
        <div class="form-row"><div class="field"><label for="field-priority">Priority</label><select id="field-priority" name="priority"><option value="low"${item.priority === "low" ? " selected" : ""}>Low</option><option value="medium"${!item.priority || item.priority === "medium" ? " selected" : ""}>Medium</option><option value="high"${item.priority === "high" ? " selected" : ""}>High</option></select></div>
          ${field("Due date", "dueDate", item.dueDate || "", "date")}</div>`;
      $("#form-submit").disabled = state.projects.length === 0;
      $("#form-submit").title = state.projects.length ? "" : "Create a project before adding tasks";
    }
    $("#modal-layer").hidden = false;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => $("#form-fields input, #form-fields textarea")?.focus(), 30);
  }

  function closeModal() {
    $("#modal-layer").hidden = true;
    document.body.style.overflow = "";
    $("#item-form").reset();
    editingId = null;
    modalKind = null;
  }

  function saveForm(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(formData.entries());
    if (modalKind === "project") {
      const name = values.name.trim();
      if (!name) return showFormError("Give your project a name to continue.");
      const duplicate = state.projects.some((project) => project.id !== editingId && project.name.toLocaleLowerCase() === name.toLocaleLowerCase());
      if (duplicate) return showFormError("You already have a project with that name.");
      if (editingId) {
        state.projects = state.projects.map((project) => project.id === editingId ? { ...project, ...values, name } : project);
        showToast("Project updated.");
      } else {
        const project = { id: uid(), name, description: values.description.trim(), color: values.color || "#8571e8", deadline: values.deadline };
        state.projects.push(project);
        selectedProjectId = project.id;
        currentView = "overview";
        showToast("Project created. Nice work.");
      }
    } else {
      if (!values.projectId || !getProject(values.projectId)) return showFormError("Choose a project for this task.");
      const title = values.title.trim();
      if (!title) return showFormError("Give your task a title to continue.");
      const previous = editingId ? state.tasks.find((task) => task.id === editingId) : null;
      const task = {
        id: editingId || uid(),
        projectId: values.projectId,
        title,
        description: values.description.trim(),
        priority: ["low", "medium", "high"].includes(values.priority) ? values.priority : "medium",
        dueDate: values.dueDate,
        status: ["todo", "progress", "done"].includes(values.status) ? values.status : "todo",
        assignee: previous?.assignee || "JD",
        ...(values.status === "done" ? { completedAt: previous?.completedAt || Date.now() } : {})
      };
      if (editingId) {
        state.tasks = state.tasks.map((existing) => existing.id === editingId ? task : existing);
        showToast("Task updated.");
      } else {
        state.tasks.push(task);
        selectedProjectId = task.projectId;
        currentView = "overview";
        showToast("Task added. You’ve got this.");
      }
    }
    saveState();
    closeModal();
    render();
  }

  function showFormError(message) {
    $("#form-error").textContent = message;
  }

  function deleteProject(id) {
    const project = getProject(id);
    if (!project || !window.confirm(`Delete “${project.name}” and its ${state.tasks.filter((task) => task.projectId === id).length} task(s)? This can’t be undone.`)) return;
    state.projects = state.projects.filter((item) => item.id !== id);
    state.tasks = state.tasks.filter((task) => task.projectId !== id);
    if (selectedProjectId === id) selectedProjectId = null;
    saveState();
    render();
    showToast("Project and its tasks deleted.");
  }

  function deleteTask(id) {
    const task = state.tasks.find((item) => item.id === id);
    if (!task || !window.confirm(`Delete “${task.title}”? This can’t be undone.`)) return;
    state.tasks = state.tasks.filter((item) => item.id !== id);
    saveState();
    render();
    showToast("Task deleted.");
  }

  function selectProject(id) {
    selectedProjectId = id;
    currentView = "overview";
    render();
    if (window.innerWidth <= 820) closeSidebar();
  }

  function closeSidebar() {
    $("#sidebar").classList.remove("open");
    $("#sidebar-scrim").classList.remove("open");
  }

  document.addEventListener("click", (event) => {
    const actionElement = event.target.closest("[data-action]");
    if (actionElement) {
      const { action, id, status } = actionElement.dataset;
      if (action === "new-task") {
        if (!state.projects.length) return showToast("Create a project before adding tasks.");
        openModal("task", null, { status: status || "todo" });
      } else if (action === "new-project") openModal("project");
      else if (action === "edit-task") openModal("task", id);
      else if (action === "edit-project") openModal("project", id);
      else if (action === "delete-task") deleteTask(id);
      else if (action === "delete-project") deleteProject(id);
      else if (action === "close-modal") closeModal();
      else if (action === "all-projects") {
        projectLimit = projectLimit >= state.projects.length ? 3 : state.projects.length;
        renderProjects();
      }
      event.stopPropagation();
      return;
    }
    const projectLink = event.target.closest("[data-project]");
    if (projectLink) {
      selectProject(projectLink.dataset.project);
      return;
    }
    const navLink = event.target.closest("[data-view]");
    if (navLink) {
      selectedProjectId = null;
      currentView = navLink.dataset.view;
      render();
      if (window.innerWidth <= 820) closeSidebar();
      return;
    }
    if (event.target === $("#modal-layer")) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !$("#modal-layer").hidden) closeModal();
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      $("#task-search").focus();
    }
  });

  $("#item-form").addEventListener("submit", saveForm);
  $("#status-filter").addEventListener("change", renderBoard);
  $("#priority-filter").addEventListener("change", renderBoard);
  $("#task-search").addEventListener("input", (event) => {
    taskSearch = event.currentTarget.value;
    renderBoard();
  });
  $("#clear-filters").addEventListener("click", () => {
    $("#status-filter").value = "all";
    $("#priority-filter").value = "all";
    $("#task-search").value = "";
    taskSearch = "";
    renderBoard();
  });
  $("#menu-toggle").addEventListener("click", () => {
    $("#sidebar").classList.add("open");
    $("#sidebar-scrim").classList.add("open");
  });
  $("#sidebar-scrim").addEventListener("click", closeSidebar);
  const now = new Date();
  $("#today-label").textContent = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(now).toUpperCase();
  renderIcons();
  render();
})();