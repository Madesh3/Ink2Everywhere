export function parseTextToTodos(text: string): string[] {
  if (!text.trim()) return [];
  
  const lines = text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
  
  return lines
    .map(line => {
      // Remove common bullet points, numbers, and checkbox markers
      return line
        .replace(/^[-•*]\s*/, '') // bullet points
        .replace(/^\d+\.\s*/, '') // numbered lists
        .replace(/^[\[\]☐□✓✗×]\s*/, '') // checkboxes
        .replace(/^[#]+\s*/, '') // headers
        .trim();
    })
    .filter(item => item.length > 0 && item.length < 200); // reasonable length filter
}

export function addTodosFromCapture(todos: string[]): void {
  if (todos.length === 0) return;
  
  // Get existing todos from localStorage
  const existing = localStorage.getItem("todos");
  let currentTodos: Array<{id: string, text: string, completed: boolean}> = [];
  
  if (existing) {
    try {
      currentTodos = JSON.parse(existing);
    } catch {
      currentTodos = [];
    }
  }
  
  // Add new todos
  const newTodos = todos.map(text => ({
    id: `captured-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    text,
    completed: false
  }));
  
  // Save to localStorage
  localStorage.setItem("todos", JSON.stringify([...currentTodos, ...newTodos]));
  
  // Trigger storage event to notify TodoList component
  window.dispatchEvent(new StorageEvent('storage', {
    key: 'todos',
    newValue: JSON.stringify([...currentTodos, ...newTodos])
  }));
}