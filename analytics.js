// analytics.js - shows the user's quiz history: filters, stat cards, two charts and a sortable table

let allResults = [];        // every result of this user
let filteredResults = [];   // results after the filters
let scoreHistoryChart = null;
let categoryChart = null;

// Current filter and sort choices
let selectedCategory = 'all';
let selectedRange = 'all';      // 'all', '7' or '30' (days)
let sortKey = 'timestamp';
let sortDirection = 'desc';

// Chart text color that is readable in both light and dark theme
Chart.defaults.color = '#64748b';

// Check login, then load the user's name, avatar and results
auth.onAuthStateChanged(async (user) => {
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    // Show the user's name and avatar
    try {
        const userDoc = await db.collection('users').doc(user.uid).get();
        if (userDoc.exists) {
            const userData = userDoc.data();
            document.getElementById('userName').textContent = userData.name || user.email.split('@')[0];

            if (userData.avatar) {
                document.getElementById('userAvatar').src = userData.avatar;
            }
        } else {
            document.getElementById('userName').textContent = user.email.split('@')[0];
        }
    } catch (error) {
        console.error('Error loading user data:', error);
        document.getElementById('userName').textContent = user.email.split('@')[0];
    }

    await loadAnalyticsData(user.uid);
});

// Read all results from Firestore: users > (user id) > results
async function loadAnalyticsData(uid) {
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');

    try {
        const snapshot = await db.collection('users')
            .doc(uid)
            .collection('results')
            .orderBy('timestamp', 'desc')
            .get();

        // No quiz taken yet: hide the page parts and show the empty message
        if (snapshot.empty) {
            loadingState.style.display = 'none';
            emptyState.style.display = 'block';
            hideDataParts();
            return;
        }

        // Turn each document into a simple object (the timestamp becomes a Date)
        allResults = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                timestamp: data.timestamp ? data.timestamp.toDate() : new Date()
            };
        });

        buildCategoryChips();
        applyFilters();
        loadingState.style.display = 'none';

    } catch (error) {
        console.error('Error loading analytics:', error);
        loadingState.style.display = 'none';
        emptyState.style.display = 'block';
        hideDataParts();
    }
}

// Hide filters, cards, charts and table (used when there is no data)
function hideDataParts() {
    ['filtersSection'].forEach(id => document.getElementById(id).style.display = 'none');
    document.querySelector('.stats-cards').style.display = 'none';
    document.querySelector('.charts-grid').style.display = 'none';
    document.querySelector('.table-card').style.display = 'none';
}

// ---------- Filters ----------

// Make one chip for "All" and one for each category the user has played
function buildCategoryChips() {
    const container = document.getElementById('categoryChips');
    const categories = ['all', ...new Set(allResults.map(r => r.category))];

    container.innerHTML = '';
    categories.forEach(category => {
        const chip = document.createElement('button');
        chip.className = 'chip' + (category === selectedCategory ? ' active' : '');
        chip.dataset.category = category;
        chip.textContent = category === 'all' ? 'All categories' : category;
        container.appendChild(chip);
    });
}

// Click on a category chip
document.getElementById('categoryChips').addEventListener('click', (e) => {
    if (e.target.classList.contains('chip')) {
        selectCategory(e.target.dataset.category);
    }
});

// Click on a time chip
document.getElementById('rangeChips').addEventListener('click', (e) => {
    if (e.target.classList.contains('chip')) {
        selectedRange = e.target.dataset.range;
        setActiveChip('rangeChips', 'range', selectedRange);
        applyFilters();
    }
});

// Choose a category (used by the chips and by the bar chart)
function selectCategory(category) {
    selectedCategory = category;
    setActiveChip('categoryChips', 'category', category);
    applyFilters();
}

// Highlight the chip that matches the value
function setActiveChip(containerId, dataName, value) {
    document.querySelectorAll(`#${containerId} .chip`).forEach(chip => {
        chip.classList.toggle('active', chip.dataset[dataName] === value);
    });
}

// Keep only the results that match the chosen category and time range
function applyFilters() {
    const now = Date.now();

    filteredResults = allResults.filter(result => {
        if (selectedCategory !== 'all' && result.category !== selectedCategory) {
            return false;
        }
        if (selectedRange !== 'all') {
            const maxAge = Number(selectedRange) * 24 * 60 * 60 * 1000;   // days to milliseconds
            if (now - result.timestamp.getTime() > maxAge) {
                return false;
            }
        }
        return true;
    });

    updateAnalytics();
}

// Redraw all parts of the page
function updateAnalytics() {
    updateStatistics();
    updateScoreHistoryChart();
    updateCategoryChart();
    updateResultsTable();
}

// ---------- Statistic cards ----------

// Count a number up from 0 to the target (small animation)
function animateNumber(id, target, suffix = '') {
    const element = document.getElementById(id);
    const duration = 600;   // milliseconds
    const start = performance.now();

    function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        element.textContent = Math.round(target * progress) + suffix;
        if (progress < 1) {
            requestAnimationFrame(step);
        }
    }
    requestAnimationFrame(step);
}

function updateStatistics() {
    const total = filteredResults.length;

    if (total === 0) {
        animateNumber('totalQuizzes', 0);
        animateNumber('averageScore', 0, '%');
        animateNumber('bestScore', 0, '%');
        animateNumber('totalTime', 0);
        return;
    }

    const average = filteredResults.reduce((sum, r) => sum + r.percentage, 0) / total;
    const best = Math.max(...filteredResults.map(r => r.percentage));
    const totalSeconds = filteredResults.reduce((sum, r) => sum + (r.timeTaken || 0), 0);

    animateNumber('totalQuizzes', total);
    animateNumber('averageScore', average, '%');
    animateNumber('bestScore', best, '%');
    animateNumber('totalTime', totalSeconds / 60);
}

// ---------- Charts ----------

// Line chart: percentage of each quiz, oldest to newest
function updateScoreHistoryChart() {
    const ctx = document.getElementById('scoreHistoryChart');

    // Remove the old chart before drawing a new one
    if (scoreHistoryChart) {
        scoreHistoryChart.destroy();
    }

    // The list is newest first, so reverse it for the chart
    const sorted = [...filteredResults].reverse();

    const labels = sorted.map(r =>
        r.timestamp.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    );
    const scores = sorted.map(r => r.percentage);

    scoreHistoryChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Score (%)',
                data: scores,
                borderColor: 'rgb(37, 99, 235)',
                backgroundColor: 'rgba(37, 99, 235, 0.12)',
                tension: 0.4,
                fill: true,
                pointRadius: 5,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: { callback: (value) => value + '%' }
                }
            }
        }
    });
}

// Bar chart: average percentage for each category. Click a bar to filter by it.
function updateCategoryChart() {
    const ctx = document.getElementById('categoryChart');

    if (categoryChart) {
        categoryChart.destroy();
    }

    // Add up the percentages of each category
    const totals = {};
    filteredResults.forEach(r => {
        if (!totals[r.category]) {
            totals[r.category] = { sum: 0, count: 0 };
        }
        totals[r.category].sum += r.percentage;
        totals[r.category].count++;
    });

    const categories = Object.keys(totals);
    const averages = categories.map(c => Math.round(totals[c].sum / totals[c].count));

    categoryChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: categories,
            datasets: [{
                label: 'Average Score (%)',
                data: averages,
                backgroundColor: [
                    'rgba(37, 99, 235, 0.85)',
                    'rgba(22, 163, 74, 0.85)',
                    'rgba(217, 119, 6, 0.85)',
                    'rgba(220, 38, 38, 0.85)',
                    'rgba(124, 58, 237, 0.85)'
                ],
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: { callback: (value) => value + '%' }
                }
            },
            // Clicking a bar filters the whole page by that category
            onClick: (event, elements) => {
                if (elements.length > 0) {
                    selectCategory(categories[elements[0].index]);
                }
            },
            // Show a hand cursor when the mouse is over a bar
            onHover: (event, elements) => {
                event.native.target.style.cursor = elements.length > 0 ? 'pointer' : 'default';
            }
        }
    });
}

// ---------- Results table ----------

// Click on a column heading to sort by that column
document.querySelectorAll('.results-table th.sortable').forEach(th => {
    th.addEventListener('click', () => {
        const key = th.dataset.sort;

        if (sortKey === key) {
            // Same column again: reverse the order
            sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            sortKey = key;
            sortDirection = key === 'category' ? 'asc' : 'desc';
        }

        updateResultsTable();
    });
});

// Sort the filtered results by the chosen column
function getSortedResults() {
    const direction = sortDirection === 'asc' ? 1 : -1;

    return [...filteredResults].sort((a, b) => {
        if (sortKey === 'category') {
            return a.category.localeCompare(b.category) * direction;
        }
        if (sortKey === 'timestamp') {
            return (a.timestamp - b.timestamp) * direction;
        }
        return (a[sortKey] - b[sortKey]) * direction;   // percentage or timeTaken
    });
}

function updateResultsTable() {
    const tbody = document.getElementById('resultsTableBody');
    const resultsCount = document.getElementById('resultsCount');

    // Show an arrow on the column that is sorted
    document.querySelectorAll('.results-table th.sortable').forEach(th => {
        const arrow = th.querySelector('.sort-arrow');
        if (th.dataset.sort === sortKey) {
            arrow.textContent = sortDirection === 'asc' ? '▲' : '▼';
        } else {
            arrow.textContent = '';
        }
    });

    tbody.innerHTML = '';

    if (filteredResults.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">No results found for these filters</td></tr>';
        resultsCount.textContent = 'Showing 0 results';
        return;
    }

    resultsCount.textContent = `Showing ${filteredResults.length} result${filteredResults.length !== 1 ? 's' : ''}`;

    getSortedResults().forEach((result, index) => {
        // Status label and color depend on the percentage
        let statusClass = 'status-poor';
        let statusText = 'Needs Work';
        if (result.percentage >= 80) {
            statusClass = 'status-excellent';
            statusText = 'Excellent';
        } else if (result.percentage >= 60) {
            statusClass = 'status-good';
            statusText = 'Good';
        } else if (result.percentage >= 40) {
            statusClass = 'status-average';
            statusText = 'Average';
        }

        const date = result.timestamp.toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${date}</td>
            <td class="category-cell"></td>
            <td><strong>${result.correctAnswers}/${result.totalQuestions}</strong></td>
            <td><strong>${result.percentage}%</strong></td>
            <td>${result.timeTaken}s</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
        `;

        // textContent keeps the category as plain text
        row.querySelector('.category-cell').textContent = result.category;
        tbody.appendChild(row);
    });
}
