// الحصول على العناصر الأساسية
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const filterButtons = document.querySelectorAll('.filter-btn');
const sortButton = document.querySelector('.sort-btn');
let isAscending = true; // حالة الفرز

// ----------------------------------------------------
// 1. تنسيق التاريخ
// ----------------------------------------------------
function formatDate(dateString) {
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('ar-EG', options);
}

// ----------------------------------------------------
// 2. بناء عنصر المهمة
// ----------------------------------------------------
function createListItem(taskData) {
    const listItem = document.createElement('li');

    const taskContent = document.createElement('div');
    taskContent.className = 'task-content';

    const taskTextSpan = document.createElement('span');
    taskTextSpan.textContent = taskData.text;
    taskTextSpan.className = 'task-text';

    const taskDateSpan = document.createElement('span');
    taskDateSpan.textContent = `تم الإنشاء: ${formatDate(taskData.date)}`;
    taskDateSpan.className = 'task-date';

    taskContent.appendChild(taskTextSpan);
    taskContent.appendChild(taskDateSpan);

    const taskActions = document.createElement('div');
    taskActions.className = 'task-actions';

    const editButton = document.createElement('button');
    editButton.textContent = '✏️';
    editButton.className = 'edit-btn';
    editButton.onclick = function (event) {
        event.stopPropagation();
        editTask(listItem, taskTextSpan);
    };

    const deleteButton = document.createElement('button');
    deleteButton.textContent = '🗑️';
    deleteButton.className = 'delete-btn';
    deleteButton.onclick = function (event) {
        event.stopPropagation();
        listItem.remove();
        saveTasks();
        filterTasks(getActiveFilter());
    };

    taskActions.appendChild(editButton);
    taskActions.appendChild(deleteButton);

    listItem.appendChild(taskContent);
    listItem.appendChild(taskActions);

    if (taskData.completed) {
        listItem.classList.add('completed');
    }

    listItem.onclick = function () {
        if (listItem.querySelector('input')) return;
        listItem.classList.toggle('completed');
        saveTasks();
        filterTasks(getActiveFilter());
    };

    listItem.dataset.date = taskData.date;

    return listItem;
}

// ----------------------------------------------------
// 3. تعديل المهمة
// ----------------------------------------------------
function editTask(listItem, taskTextSpan) {
    const currentText = taskTextSpan.textContent;

    const inputField = document.createElement('input');
    inputField.type = 'text';
    inputField.value = currentText;
    inputField.style.flexGrow = '1';
    inputField.style.padding = '5px';
    inputField.style.border = '1px solid #a3c9a8';

    const taskContent = listItem.querySelector('.task-content');
    taskContent.replaceChild(inputField, taskTextSpan);

    inputField.focus();

    const saveButton = document.createElement('button');
    saveButton.textContent = '💾';
    saveButton.className = 'save-btn';

    const taskActions = listItem.querySelector('.task-actions');
    const originalActions = taskActions.cloneNode(true);
    taskActions.innerHTML = '';
    taskActions.appendChild(saveButton);

    saveButton.onclick = function (event) {
        event.stopPropagation();
        const newText = inputField.value.trim();

        if (newText !== '') {
            taskTextSpan.textContent = newText;
            taskContent.replaceChild(taskTextSpan, inputField);
            saveTasks();
            loadTasks();
        } else {
            taskContent.replaceChild(taskTextSpan, inputField);
            taskActions.innerHTML = originalActions.innerHTML;
            loadTasks();
        }
    };

    inputField.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            saveButton.click();
        }
    });
}

// ----------------------------------------------------
// 4. إضافة مهمة
// ----------------------------------------------------
function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === '') {
        alert('الرجاء إدخال مهمة.');
        return;
    }

    const newTaskData = {
        text: taskText,
        completed: false,
        date: new Date().toISOString()
    };

    const newListItem = createListItem(newTaskData);
    taskList.appendChild(newListItem);

    taskInput.value = '';
    saveTasks();
    loadTasks();
}

// ----------------------------------------------------
// 5. حفظ المهام
// ----------------------------------------------------
function saveTasks() {
    const tasks = [];
    taskList.querySelectorAll('li').forEach(item => {
        tasks.push({
            text: item.querySelector('.task-text').textContent.trim(),
            completed: item.classList.contains('completed'),
            date: item.dataset.date
        });
    });
    localStorage.setItem('myToDoTasks', JSON.stringify(tasks));
}

// ----------------------------------------------------
// 6. تحميل المهام
// ----------------------------------------------------
function loadTasks() {
    const tasks = JSON.parse(localStorage.getItem('myToDoTasks')) || [];

    // ترتيب حسب التاريخ حسب الحالة الحالية
    tasks.sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return isAscending ? dateA - dateB : dateB - dateA;
    });

    taskList.innerHTML = '';
    tasks.forEach(task => {
        const listItem = createListItem(task);
        taskList.appendChild(listItem);
    });

    filterTasks(getActiveFilter());
}

// ----------------------------------------------------
// 7. الفرز
// ----------------------------------------------------
function sortTasks() {
    isAscending = !isAscending;
    sortButton.textContent = isAscending ? 'ترتيب حسب التاريخ ↓' : 'ترتيب حسب التاريخ ↑';
    loadTasks();
}

// ----------------------------------------------------
// 8. الفلترة
// ----------------------------------------------------
function filterTasks(filterType) {
    filterButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filterType) {
            btn.classList.add('active');
        }
    });

    localStorage.setItem('activeFilter', filterType);

    const allTasks = taskList.querySelectorAll('li');
    allTasks.forEach(task => {
        const isCompleted = task.classList.contains('completed');
        let shouldShow = false;

        if (filterType === 'all') {
            shouldShow = true;
        } else if (filterType === 'completed' && isCompleted) {
            shouldShow = true;
        } else if (filterType === 'pending' && !isCompleted) {
            shouldShow = true;
        }

        task.style.display = shouldShow ? 'flex' : 'none';
    });
}

// ----------------------------------------------------
// 9. جلب الفلتر النشط من التخزين المحلي
// ----------------------------------------------------
function getActiveFilter() {
    return localStorage.getItem('activeFilter') || 'all';
}

// ----------------------------------------------------
// 10. تحميل المهام عند تشغيل الصفحة
// ----------------------------------------------------
window.onload = function () {
    loadTasks();
    filterTasks(getActiveFilter());
};
