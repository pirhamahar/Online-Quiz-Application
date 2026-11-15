// admin.js - admin panel: dashboard, categories, questions and users
// Only users with admin = true in their Firestore document can use this page.

let currentUser = null;
let selectedCategoryId = '';     // category chosen in the Questions tab
let editingCategoryId = null;    // null means "adding a new category"
let editingQuestionId = null;    // null means "adding a new question"

// ---------- Small helper functions ----------

// Small message at the bottom of the screen
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    document.getElementById('toastMessage').textContent = message;
    toast.className = `toast show ${type}`;

    setTimeout(() => toast.classList.remove('show'), 3000);
}

// Make text safe before we put it inside HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : text;
    return div.innerHTML;
}

function openModal(id) {
    document.getElementById(id).classList.add('active');
}

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}

// Every "x" and "Cancel" button has data-close="modalId"
document.querySelectorAll('[data-close]').forEach(button => {
    button.addEventListener('click', () => closeModal(button.dataset.close));
});

// Clicking the dark area around a pop-up closes it
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal(modal.id);
        }
    });
});

// ---------- Check that the user is an admin ----------
auth.onAuthStateChanged(async (user) => {
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    try {
        const userDoc = await db.collection('users').doc(user.uid).get();
        const userData = userDoc.exists ? userDoc.data() : null;

        // Not an admin: show a message and go back to the home page
        if (!userData || userData.admin !== true) {
            showToast('Access denied. Admin only.', 'error');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            return;
        }

        currentUser = user;
        document.getElementById('adminName').textContent = userData.name || user.email;
        if (userData.avatar) {
            document.getElementById('adminAvatar').src = userData.avatar;
        }

        // Show the page and load the first tab
        document.getElementById('adminContent').style.display = 'block';
        loadDashboard();

    } catch (error) {
        console.error('Error checking admin access:', error);
        showToast('Could not check admin access', 'error');
    }
});

// Logout button
document.getElementById('logoutBtn').addEventListener('click', () => {
    auth.signOut().then(() => {
        window.location.href = 'login.html';
    });
});

// ---------- Tabs ----------
document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => showSection(tab.dataset.section));
});

function showSection(name) {
    // Highlight the tab and show only its section
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.section === name);
    });
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.toggle('active', section.id === `${name}-section`);
    });

    // Load fresh data for that tab
    if (name === 'dashboard') {
        loadDashboard();
    } else if (name === 'categories') {
        loadCategories();
    } else if (name === 'questions') {
        fillCategorySelect();
    } else if (name === 'users') {
        loadUsers();
    }
}

// ===================== DASHBOARD =====================

// Draw simple horizontal bars: items = [{ label, value }]
function renderBars(containerId, items, emptyText) {
    const box = document.getElementById(containerId);

    if (items.length === 0) {
        box.innerHTML = `<p class="admin-muted">${emptyText}</p>`;
        return;
    }

    const max = Math.max(...items.map(item => item.value));

    box.innerHTML = items.map(item => `
        <div class="bar-row">
            <span class="bar-label" title="${escapeHtml(item.label)}">${escapeHtml(item.label)}</span>
            <div class="bar-track"><div class="bar-fill" style="width: ${(item.value / max) * 100}%"></div></div>
            <span class="bar-value">${item.value}</span>
        </div>
    `).join('');
}

async function loadDashboard() {
    try {
        // Read users, custom categories and every quiz result of every user
        const [usersSnap, categoriesSnap, resultsSnap] = await Promise.all([
            db.collection('users').get(),
            db.collection('categories').get(),
            db.collectionGroup('results').get()
        ]);

        // Count the questions in each custom category
        const questionCounts = await Promise.all(
            categoriesSnap.docs.map(doc =>
                db.collection('categories').doc(doc.id).collection('questions').get().then(snap => snap.size)
            )
        );
        const totalQuestions = questionCounts.reduce((sum, count) => sum + count, 0);

        // Quizzes taken and the average score of all users
        const results = resultsSnap.docs.map(doc => doc.data());
        const average = results.length > 0
            ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length)
            : 0;

        document.getElementById('totalUsers').textContent = usersSnap.size;
        document.getElementById('totalQuizzes').textContent = results.length;
        document.getElementById('averageScore').textContent = average + '%';
        document.getElementById('totalCategories').textContent = categoriesSnap.size;
        document.getElementById('totalQuestions').textContent = totalQuestions;

        // Bars: quizzes taken by category (most popular first)
        const quizCounts = {};
        results.forEach(r => {
            quizCounts[r.category] = (quizCounts[r.category] || 0) + 1;
        });
        const quizItems = Object.keys(quizCounts)
            .map(name => ({ label: name, value: quizCounts[name] }))
            .sort((a, b) => b.value - a.value);
        renderBars('quizzesByCategory', quizItems, 'No quizzes have been taken yet.');

        // Bars: questions in each custom category
        const questionItems = categoriesSnap.docs
            .map((doc, i) => ({ label: `${doc.data().icon} ${doc.data().name}`, value: questionCounts[i] }))
            .filter(item => item.value > 0);
        renderBars('questionsByCategory', questionItems, 'No custom questions yet. Add some in the Questions tab.');

    } catch (error) {
        console.error('Error loading dashboard:', error);
        showToast('Failed to load the dashboard', 'error');
    }
}

// ===================== CATEGORIES =====================

async function loadCategories() {
    const grid = document.getElementById('categoriesGrid');
    grid.innerHTML = '<div class="admin-empty">Loading...</div>';

    try {
        const snapshot = await db.collection('categories').orderBy('name').get();

        if (snapshot.empty) {
            grid.innerHTML = `
                <div class="admin-empty">
                    <div class="big">📁</div>
                    <h3>No custom categories yet</h3>
                    <p>Click "Add Category" to create your first one.</p>
                </div>`;
            return;
        }

        // How many questions does each category have?
        const counts = await Promise.all(
            snapshot.docs.map(doc =>
                db.collection('categories').doc(doc.id).collection('questions').get().then(snap => snap.size)
            )
        );

        grid.innerHTML = snapshot.docs.map((doc, i) => {
            const category = doc.data();
            return `
                <div class="admin-card">
                    <div class="admin-card-icon">${escapeHtml(category.icon)}</div>
                    <h3>${escapeHtml(category.name)}</h3>
                    <p>${escapeHtml(category.description)}</p>
                    <div class="admin-card-count">${counts[i]} question${counts[i] !== 1 ? 's' : ''}</div>
                    <div class="admin-card-actions">
                        <button class="btn btn-primary btn-small" data-action="questions" data-id="${doc.id}">Questions</button>
                        <button class="btn btn-secondary btn-small" data-action="edit" data-id="${doc.id}">Edit</button>
                        <button class="btn btn-danger btn-small" data-action="delete" data-id="${doc.id}">Delete</button>
                    </div>
                </div>`;
        }).join('');

    } catch (error) {
        console.error('Error loading categories:', error);
        grid.innerHTML = '<div class="admin-empty">Could not load categories.</div>';
        showToast('Failed to load categories', 'error');
    }
}

// Clicks on the buttons inside the category cards
document.getElementById('categoriesGrid').addEventListener('click', (e) => {
    const button = e.target.closest('button[data-action]');
    if (!button) {
        return;
    }

    const id = button.dataset.id;
    if (button.dataset.action === 'edit') {
        editCategory(id);
    } else if (button.dataset.action === 'delete') {
        deleteCategory(id);
    } else if (button.dataset.action === 'questions') {
        openQuestionsFor(id);
    }
});

// "Add Category" button
document.getElementById('addCategoryBtn').addEventListener('click', () => {
    editingCategoryId = null;
    document.getElementById('categoryModalTitle').textContent = 'Add Category';
    document.getElementById('categoryForm').reset();
    openModal('categoryModal');
});

// Save a new or edited category
document.getElementById('categoryForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('categoryName').value.trim();
    const icon = document.getElementById('categoryIcon').value.trim();
    const description = document.getElementById('categoryDescription').value.trim();

    if (name.length < 2) {
        showToast('Category name must be at least 2 characters', 'error');
        return;
    }

    const saveBtn = document.getElementById('saveCategoryBtn');
    saveBtn.disabled = true;

    try {
        const categoryData = {
            name,
            icon,
            description,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        if (editingCategoryId) {
            await db.collection('categories').doc(editingCategoryId).update(categoryData);
            showToast('Category updated');
        } else {
            categoryData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
            await db.collection('categories').add(categoryData);
            showToast('Category created');
        }

        closeModal('categoryModal');
        loadCategories();

    } catch (error) {
        console.error('Error saving category:', error);
        showToast('Failed to save the category', 'error');
    }

    saveBtn.disabled = false;
});

// Fill the form with an existing category
async function editCategory(categoryId) {
    try {
        const doc = await db.collection('categories').doc(categoryId).get();
        const category = doc.data();

        editingCategoryId = categoryId;
        document.getElementById('categoryModalTitle').textContent = 'Edit Category';
        document.getElementById('categoryName').value = category.name;
        document.getElementById('categoryIcon').value = category.icon;
        document.getElementById('categoryDescription').value = category.description;
        openModal('categoryModal');

    } catch (error) {
        console.error('Error loading category:', error);
        showToast('Failed to load the category', 'error');
    }
}

// Delete a category and all its questions
async function deleteCategory(categoryId) {
    if (!confirm('Delete this category and all of its questions?')) {
        return;
    }

    try {
        // Delete the questions first, then the category
        const questions = await db.collection('categories').doc(categoryId).collection('questions').get();
        const batch = db.batch();
        questions.forEach(doc => batch.delete(doc.ref));
        await batch.commit();

        await db.collection('categories').doc(categoryId).delete();

        showToast('Category deleted');
        loadCategories();

    } catch (error) {
        console.error('Error deleting category:', error);
        showToast('Failed to delete the category', 'error');
    }
}

// ===================== QUESTIONS =====================

// Fill the category dropdown (keeps the chosen category)
async function fillCategorySelect() {
    const select = document.getElementById('categorySelect');

    try {
        const snapshot = await db.collection('categories').orderBy('name').get();

        select.innerHTML = '<option value="">Select a category</option>';
        snapshot.forEach(doc => {
            const option = document.createElement('option');
            option.value = doc.id;
            option.textContent = `${doc.data().icon} ${doc.data().name}`;
            select.appendChild(option);
        });

        // Keep the same category selected if it still exists
        select.value = selectedCategoryId;
        if (select.value !== selectedCategoryId) {
            selectedCategoryId = '';
        }
        updateQuestionsView();

    } catch (error) {
        console.error('Error loading categories for the list:', error);
        showToast('Failed to load categories', 'error');
    }
}

// Jump from a category card to its questions
async function openQuestionsFor(categoryId) {
    selectedCategoryId = categoryId;
    showSection('questions');
}

// The user chose another category
document.getElementById('categorySelect').addEventListener('change', (e) => {
    selectedCategoryId = e.target.value;
    updateQuestionsView();
});

// Enable / disable the "Add Question" button and show the questions
function updateQuestionsView() {
    document.getElementById('addQuestionBtn').disabled = !selectedCategoryId;

    if (selectedCategoryId) {
        loadQuestions(selectedCategoryId);
    } else {
        document.getElementById('questionsList').innerHTML = `
            <div class="admin-empty">
                <div class="big">❓</div>
                <h3>Choose a category</h3>
                <p>Select a category above to see and add its questions.</p>
            </div>`;
    }
}

async function loadQuestions(categoryId) {
    const list = document.getElementById('questionsList');
    list.innerHTML = '<div class="admin-empty">Loading...</div>';

    try {
        const snapshot = await db.collection('categories').doc(categoryId)
            .collection('questions').orderBy('order', 'asc').get();

        if (snapshot.empty) {
            list.innerHTML = `
                <div class="admin-empty">
                    <div class="big">📝</div>
                    <h3>No questions yet</h3>
                    <p>Click "Add Question" to write the first one.</p>
                </div>`;
            return;
        }

        list.innerHTML = snapshot.docs.map((doc, index) => {
            const q = doc.data();
            return `
                <div class="admin-question">
                    <div class="admin-question-top">
                        <span class="admin-question-number">Question ${index + 1}</span>
                        <div class="admin-card-actions">
                            <button class="btn btn-secondary btn-small" data-action="edit" data-id="${doc.id}">Edit</button>
                            <button class="btn btn-danger btn-small" data-action="delete" data-id="${doc.id}">Delete</button>
                        </div>
                    </div>
                    <div class="q-text">${escapeHtml(q.question)}</div>
                    <div class="opt-list">
                        ${q.options.map((option, i) => `
                            <div class="opt-item ${i === q.correct ? 'correct' : ''}">
                                <span class="opt-letter">${String.fromCharCode(65 + i)}</span>
                                <span>${escapeHtml(option)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>`;
        }).join('');

    } catch (error) {
        console.error('Error loading questions:', error);
        list.innerHTML = '<div class="admin-empty">Could not load questions.</div>';
        showToast('Failed to load questions', 'error');
    }
}

// Clicks on Edit / Delete inside the question list
document.getElementById('questionsList').addEventListener('click', (e) => {
    const button = e.target.closest('button[data-action]');
    if (!button) {
        return;
    }

    if (button.dataset.action === 'edit') {
        editQuestion(button.dataset.id);
    } else {
        deleteQuestion(button.dataset.id);
    }
});

// "Add Question" button
document.getElementById('addQuestionBtn').addEventListener('click', () => {
    editingQuestionId = null;
    document.getElementById('questionModalTitle').textContent = 'Add Question';
    document.getElementById('questionForm').reset();
    openModal('questionModal');
});

// Save a new or edited question
document.getElementById('questionForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!selectedCategoryId) {
        showToast('Please select a category first', 'error');
        return;
    }

    const question = document.getElementById('questionText').value.trim();
    const options = [0, 1, 2, 3].map(i => document.getElementById('option' + i).value.trim());
    const correct = parseInt(document.getElementById('correctAnswer').value);

    // The 4 options must be different from each other
    if (new Set(options).size !== 4) {
        showToast('The 4 options must be different', 'error');
        return;
    }

    const saveBtn = document.getElementById('saveQuestionBtn');
    saveBtn.disabled = true;

    try {
        const questionsRef = db.collection('categories').doc(selectedCategoryId).collection('questions');
        const questionData = {
            question,
            options,
            correct,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        if (editingQuestionId) {
            await questionsRef.doc(editingQuestionId).update(questionData);
            showToast('Question updated');
        } else {
            // order = the time it was created, so new questions go to the end
            questionData.order = Date.now();
            questionData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
            await questionsRef.add(questionData);
            showToast('Question added');
        }

        closeModal('questionModal');
        loadQuestions(selectedCategoryId);

    } catch (error) {
        console.error('Error saving question:', error);
        showToast('Failed to save the question', 'error');
    }

    saveBtn.disabled = false;
});

// Fill the form with an existing question
async function editQuestion(questionId) {
    try {
        const doc = await db.collection('categories').doc(selectedCategoryId)
            .collection('questions').doc(questionId).get();
        const q = doc.data();

        editingQuestionId = questionId;
        document.getElementById('questionModalTitle').textContent = 'Edit Question';
        document.getElementById('questionText').value = q.question;
        q.options.forEach((option, i) => {
            document.getElementById('option' + i).value = option;
        });
        document.getElementById('correctAnswer').value = q.correct;
        openModal('questionModal');

    } catch (error) {
        console.error('Error loading question:', error);
        showToast('Failed to load the question', 'error');
    }
}

async function deleteQuestion(questionId) {
    if (!confirm('Delete this question?')) {
        return;
    }

    try {
        await db.collection('categories').doc(selectedCategoryId)
            .collection('questions').doc(questionId).delete();
        showToast('Question deleted');
        loadQuestions(selectedCategoryId);

    } catch (error) {
        console.error('Error deleting question:', error);
        showToast('Failed to delete the question', 'error');
    }
}

// ===================== USERS =====================

async function loadUsers() {
    const body = document.getElementById('usersTableBody');
    body.innerHTML = '<tr><td colspan="5" class="admin-muted">Loading...</td></tr>';

    try {
        const snapshot = await db.collection('users').get();

        // Sort by name (or email if there is no name)
        const users = snapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() }))
            .sort((a, b) => (a.name || a.email || '').localeCompare(b.name || b.email || ''));

        document.getElementById('usersCount').textContent =
            `${users.length} user${users.length !== 1 ? 's' : ''} registered`;

        body.innerHTML = users.map(user => {
            const isMe = user.id === currentUser.uid;
            const isAdmin = user.admin === true;
            const joined = user.createdAt
                ? user.createdAt.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : '-';

            return `
                <tr>
                    <td>${escapeHtml(user.name || '-')}${isMe ? ' (you)' : ''}</td>
                    <td>${escapeHtml(user.email || '-')}</td>
                    <td>${joined}</td>
                    <td><span class="role-badge ${isAdmin ? 'admin' : ''}">${isAdmin ? 'Admin' : 'User'}</span></td>
                    <td>
                        <button class="btn btn-secondary btn-small" data-id="${user.id}" data-admin="${isAdmin}"
                            ${isMe ? 'disabled title="You cannot change your own role"' : ''}>
                            ${isAdmin ? 'Remove admin' : 'Make admin'}
                        </button>
                    </td>
                </tr>`;
        }).join('');

    } catch (error) {
        console.error('Error loading users:', error);
        body.innerHTML = '<tr><td colspan="5" class="admin-muted">Could not load users.</td></tr>';
        showToast('Failed to load users', 'error');
    }
}

// Make admin / Remove admin buttons
document.getElementById('usersTableBody').addEventListener('click', async (e) => {
    const button = e.target.closest('button[data-id]');
    if (!button || button.disabled) {
        return;
    }

    const makeAdmin = button.dataset.admin !== 'true';
    const message = makeAdmin
        ? 'Give this user admin access?'
        : 'Remove admin access from this user?';

    if (!confirm(message)) {
        return;
    }

    try {
        await db.collection('users').doc(button.dataset.id).update({ admin: makeAdmin });
        showToast(makeAdmin ? 'User is now an admin' : 'Admin access removed');
        loadUsers();

    } catch (error) {
        console.error('Error changing role:', error);
        showToast('Failed to change the role', 'error');
    }
});
