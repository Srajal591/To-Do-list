
        class DynamicIslandTodo {
            constructor() {
                this.todos = [];
                this.isExpanded = false;
                this.nextId = 1;
                
                this.initElements();
                this.bindEvents();
                this.updateCounters();
            }

            initElements() {
                this.island = document.getElementById('dynamicIsland');
                this.collapsedContent = document.getElementById('collapsedContent');
                this.expandedContent = document.getElementById('expandedContent');
                this.todoInput = document.getElementById('todoInput');
                this.addBtn = document.getElementById('addBtn');
                this.todoList = document.getElementById('todoList');
                this.remainingCounter = document.getElementById('remainingCounter');
                this.completedCounter = document.getElementById('completedCounter');
            }

            bindEvents() {
                // Click to expand
                this.collapsedContent.addEventListener('click', () => this.expand());
                
                // Add todo events
                this.addBtn.addEventListener('click', () => this.addTodo());
                this.todoInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') this.addTodo();
                });

                // Click outside to collapse
                document.addEventListener('mousedown', (e) => {
                    if (this.isExpanded && !this.island.contains(e.target)) {
                        this.collapse();
                    }
                });
            }

            expand() {
                if (this.isExpanded) return;
                
                this.isExpanded = true;
                this.island.classList.add('expanded');
                
                // Animate expansion
                gsap.to(this.island, {
                    width: 'var(--di-expanded-width)',
                    borderRadius: 'var(--di-expanded-radius)',
                    duration: 0.4,
                    ease: "back.out(1.7)"
                });

                // Hide collapsed content
                gsap.to(this.collapsedContent, {
                    opacity: 0,
                    duration: 0.1,
                    onComplete: () => {
                        this.collapsedContent.classList.add('hidden');
                        this.expandedContent.classList.add('visible');
                        
                        // Show expanded content
                        gsap.fromTo(this.expandedContent, 
                            { opacity: 0, y: -10 },
                            { 
                                opacity: 1, 
                                y: 0, 
                                duration: 0.3,
                                ease: "power2.out",
                                onComplete: () => {
                                    this.todoInput.focus();
                                }
                            }
                        );
                    }
                });
            }

            collapse() {
                if (!this.isExpanded) return;
                
                this.isExpanded = false;
                
                // Hide expanded content
                gsap.to(this.expandedContent, {
                    opacity: 0,
                    y: -10,
                    duration: 0.2,
                    onComplete: () => {
                        this.expandedContent.classList.remove('visible');
                        this.collapsedContent.classList.remove('hidden');
                        
                        // Show collapsed content
                        gsap.fromTo(this.collapsedContent,
                            { opacity: 0 },
                            { opacity: 1, duration: 0.2 }
                        );
                    }
                });

                // Animate collapse
                gsap.to(this.island, {
                    width: 'var(--di-collapsed-width)',
                    height: 'var(--di-collapsed-height)',
                    borderRadius: 'var(--di-border-radius)',
                    duration: 0.4,
                    ease: "back.out(1.7)",
                    onComplete: () => {
                        this.island.classList.remove('expanded');
                    }
                });
            }

            addTodo() {
                const text = this.todoInput.value.trim();
                if (!text) return;

                const todo = {
                    id: this.nextId++,
                    text: text,
                    completed: false
                };

                this.todos.push(todo);
                this.todoInput.value = '';
                this.renderTodos();
                this.updateCounters();
            }

            toggleTodo(id) {
                const todo = this.todos.find(t => t.id === id);
                if (todo) {
                    todo.completed = !todo.completed;
                    this.renderTodos();
                    this.updateCounters();
                }
            }

            removeTodo(id) {
                const todoElement = document.querySelector(`[data-id="${id}"]`);
                
                gsap.to(todoElement, {
                    opacity: 0,
                    height: 0,
                    marginBottom: 0,
                    duration: 0.3,
                    ease: "power2.out",
                    onComplete: () => {
                        this.todos = this.todos.filter(t => t.id !== id);
                        this.renderTodos();
                        this.updateCounters();
                    }
                });
            }

            renderTodos() {
                // Sort todos: incomplete first, then completed
                const sortedTodos = [...this.todos].sort((a, b) => {
                    if (a.completed === b.completed) return 0;
                    return a.completed ? 1 : -1;
                });

                this.todoList.innerHTML = '';

                sortedTodos.forEach((todo, index) => {
                    const li = document.createElement('li');
                    li.className = 'todo-item';
                    li.setAttribute('data-id', todo.id);
                    li.setAttribute('role', 'listitem');

                    li.innerHTML = `
                        <span class="todo-text ${todo.completed ? 'completed' : ''}" onclick="todoApp.toggleTodo(${todo.id})">
                            ${todo.text}
                        </span>
                        <div class="todo-actions">
                            <button class="action-btn" onclick="todoApp.toggleTodo(${todo.id})" 
                                    aria-label="${todo.completed ? 'Revert' : 'Complete'} '${todo.text}'">
                                ${todo.completed ? 
                                    '<svg class="icon" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>' :
                                    '<svg class="icon" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>'
                                }
                            </button>
                            <div class="separator"></div>
                            <button class="action-btn" onclick="todoApp.removeTodo(${todo.id})" 
                                    aria-label="Remove '${todo.text}' from the list">
                                <svg class="icon" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                            </button>
                        </div>
                    `;

                    this.todoList.appendChild(li);

                    // Animate in new todos
                    gsap.fromTo(li, 
                        { opacity: 0, y: -10, height: 0 },
                        { 
                            opacity: 1, 
                            y: 0, 
                            height: 'auto',
                            duration: 0.3,
                            delay: index * 0.05,
                            ease: "back.out(1.7)"
                        }
                    );
                });
            }

            updateCounters() {
                const completed = this.todos.filter(t => t.completed).length;
                const remaining = this.todos.length - completed;

                // Update remaining counter
                if (remaining > 0) {
                    this.remainingCounter.textContent = remaining;
                    this.remainingCounter.style.display = 'flex';
                } else {
                    this.remainingCounter.style.display = 'none';
                }

                // Update completed counter
                if (completed > 0) {
                    this.completedCounter.textContent = completed;
                    this.completedCounter.style.display = 'flex';
                } else {
                    this.completedCounter.style.display = 'none';
                }
            }
        }

        // Initialize the app
        const todoApp = new DynamicIslandTodo();

        
         /* body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background-image: url('image.png');
    background-size: cover;
    background-position: Top center;
    background-repeat: no-repeat;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center; 
    overflow: hidden;
} */