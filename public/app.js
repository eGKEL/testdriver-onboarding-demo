const storageKey = 'testdriver-onboarding-demo.tasks.v1';
const sampleTasks = [
  { id: 'sample-1', title: 'Review the onboarding notes', completed: true },
  { id: 'sample-2', title: 'Test the task filters', completed: false },
  { id: 'sample-3', title: 'Share the test results', completed: false },
];

const copySamples = () => sampleTasks.map((task) => ({ ...task }));
const form = document.querySelector('#task-form');
const input = document.querySelector('#new-task');
const list = document.querySelector('#task-list');
const status = document.querySelector('#status');
let filter = 'all';
let tasks = loadTasks();

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (
      Array.isArray(saved) && saved.length <= 200 &&
      saved.every((task) => task && typeof task.id === 'string' &&
        typeof task.title === 'string' && task.title.length > 0 &&
        task.title.length <= 120 && typeof task.completed === 'boolean')
    ) return saved;
  } catch {
    // A fresh checklist also works when local storage is blocked or malformed.
  }
  return copySamples();
}

function persistTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
  } catch {
    status.textContent = 'Your changes work in this tab, but browser storage is unavailable.';
  }
}

function announce(message) {
  status.textContent = message;
}

function render() {
  const completed = tasks.filter((task) => task.completed).length;
  const remaining = tasks.length - completed;
  const visible = tasks.filter((task) => filter === 'all' ||
    (filter === 'active' ? !task.completed : task.completed));

  document.querySelector('#completed-count').textContent = completed;
  document.querySelector('#total-count').textContent = tasks.length;
  document.querySelector('#remaining-count').textContent = `${remaining} ${remaining === 1 ? 'task' : 'tasks'} left`;
  document.querySelector('#progress').max = Math.max(tasks.length, 1);
  document.querySelector('#progress').value = completed;
  document.querySelector('#visible-count').textContent = `${visible.length} ${visible.length === 1 ? 'task' : 'tasks'} shown`;

  for (const button of document.querySelectorAll('[data-filter]')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  }

  list.replaceChildren();
  for (const task of visible) {
    const item = document.createElement('li');
    item.className = `task-item${task.completed ? ' is-completed' : ''}`;

    const label = document.createElement('label');
    label.className = 'task-label';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    const title = document.createElement('span');
    title.textContent = task.title;
    checkbox.addEventListener('change', () => {
      task.completed = checkbox.checked;
      persistTasks();
      render();
      announce(`${task.title} marked ${task.completed ? 'completed' : 'active'}.`);
    });
    label.append(checkbox, title);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete-button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Delete ${task.title}`);
    remove.title = 'Delete task';
    remove.addEventListener('click', () => {
      tasks = tasks.filter((candidate) => candidate.id !== task.id);
      persistTasks();
      render();
      announce(`Deleted ${task.title}.`);
    });

    item.append(label, remove);
    list.append(item);
  }

  const empty = document.querySelector('#empty-state');
  empty.hidden = visible.length !== 0;
  const emptyMessages = {
    all: ['Your checklist is clear.', 'Add a task when you are ready for the next step.'],
    active: ['All caught up.', 'There are no active tasks. Add one or view your completed work.'],
    completed: ['No completed tasks yet.', 'Check off an active task and it will appear here.'],
  };
  document.querySelector('#empty-title').textContent = emptyMessages[filter][0];
  document.querySelector('#empty-description').textContent = emptyMessages[filter][1];
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) {
    announce('Enter a task before adding it.');
    input.focus();
    return;
  }
  if (tasks.length >= 200) {
    announce('This demo supports 200 tasks. Delete a task or reset the demo to add more.');
    return;
  }
  tasks.push({ id: crypto.randomUUID(), title, completed: false });
  filter = 'all';
  persistTasks();
  render();
  form.reset();
  input.focus();
  announce(`Added ${title}.`);
});

for (const button of document.querySelectorAll('[data-filter]')) {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    render();
    announce(`Showing ${filter} tasks.`);
  });
}

document.querySelector('#reset-demo').addEventListener('click', () => {
  tasks = copySamples();
  filter = 'all';
  persistTasks();
  render();
  announce('Demo reset to the three sample tasks.');
});

render();
