// quiz.js - loads questions, runs the quiz, shows the timer, saves the result
// (the backup questions are in questions.js as "quizData")

// Match our category names to the Open Trivia Database category IDs
const categoryMapping = {
    'general': { id: 9, name: 'General Knowledge' },
    'science': { id: 17, name: 'Science & Nature' },
    'technology': { id: 18, name: 'Computers' },
    'sports': { id: 21, name: 'Sports' },
    'history': { id: 23, name: 'History' },
    'geography': { id: 22, name: 'Geography' },
    'movies': { id: 11, name: 'Movies' },
    'music': { id: 12, name: 'Music' },
    'books': { id: 10, name: 'Books' },
    'animals': { id: 27, name: 'Animals' }
};

// Quiz state
let currentCategory = '';
let currentQuestionIndex = 0;
let score = 0;
let timeLeft = 15;          // seconds for each question
let timerInterval;
let quizStartTime;
let questions = [];

// Get the category from the page address, e.g. quiz.html?category=science
const urlParams = new URLSearchParams(window.location.search);
currentCategory = urlParams.get('category');

// Only logged-in users can take a quiz
auth.onAuthStateChanged((user) => {
    if (!user) {
        window.location.href = 'login.html';
    } else {
        initQuiz();
    }
});

// The API sends text like "&quot;" - this turns it back into normal characters
function decodeHTML(html) {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
}

// Mix the order of an array (so the right answer is not always in the same place)
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Get 10 questions from the Open Trivia Database API
async function fetchQuestionsFromAPI(category) {
    const categoryInfo = categoryMapping[category];
    const apiUrl = `https://opentdb.com/api.php?amount=10&category=${categoryInfo.id}&type=multiple`;

    const response = await fetch(apiUrl);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // response_code 0 means success
    if (data.response_code !== 0) {
        throw new Error('API returned no results or error');
    }

    // Change the API format into our format (question, options, correct)
    return data.results.map(q => {
        const correctAnswer = decodeHTML(q.correct_answer);
        const incorrectAnswers = q.incorrect_answers.map(ans => decodeHTML(ans));

        // Put the right answer with the wrong ones, then shuffle
        const shuffledOptions = shuffleArray([correctAnswer, ...incorrectAnswers]);

        return {
            question: decodeHTML(q.question),
            options: shuffledOptions,
            correct: shuffledOptions.indexOf(correctAnswer)   // position of the right answer
        };
    });
}

// Show the "Loading questions..." box
function showLoading() {
    const quizContainer = document.querySelector('.quiz-container');

    let loadingOverlay = document.getElementById('loadingOverlay');
    if (!loadingOverlay) {
        loadingOverlay = document.createElement('div');
        loadingOverlay.id = 'loadingOverlay';
        loadingOverlay.className = 'loading-overlay';
        loadingOverlay.innerHTML = `
            <div class="loading-content">
                <div class="spinner"></div>
                <p>Loading questions...</p>
            </div>
        `;
        quizContainer.appendChild(loadingOverlay);
    }

    loadingOverlay.style.display = 'flex';
}

function hideLoading() {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }
}

// Show an error screen with two buttons
function showError(message) {
    const quizContainer = document.querySelector('.quiz-container');

    const errorDiv = document.createElement('div');
    errorDiv.className = 'quiz-error-message';
    errorDiv.innerHTML = `
        <div class="error-icon">⚠️</div>
        <h2>Oops! Something went wrong</h2>
        <p>${message}</p>
        <div class="error-actions">
            <button class="btn btn-primary" onclick="location.reload()">Try Again</button>
            <button class="btn btn-secondary" onclick="window.location.href='index.html'">Back to Home</button>
        </div>
    `;

    quizContainer.innerHTML = '';
    quizContainer.appendChild(errorDiv);
}

// Start the quiz: load questions (API first, backup questions if it fails)
async function initQuiz() {
    // If there is no category in the address, go back to the home page
    if (!currentCategory) {
        window.location.href = 'index.html';
        return;
    }

    showLoading();

    try {
        if (categoryMapping[currentCategory]) {
            // One of the 10 default categories
            document.getElementById('categoryName').textContent = categoryMapping[currentCategory].name;

            try {
                // 1) Try the live API
                questions = await fetchQuestionsFromAPI(currentCategory);
                console.log('Questions loaded from API');
            } catch (apiError) {
                // 2) API failed, so use the backup questions from questions.js
                console.warn('API fetch failed, using backup questions', apiError);
                questions = quizData[currentCategory];
            }
        } else {
            // A category made by the admin: its questions are stored in Firestore
            questions = await loadCategoryFromFirestore(currentCategory);
        }

        if (!questions || questions.length === 0) {
            throw new Error('EMPTY');
        }

        hideLoading();
        quizStartTime = Date.now();
        document.getElementById('totalQuestions').textContent = questions.length;
        loadQuestion();

    } catch (error) {
        console.error('Error loading quiz:', error);
        hideLoading();

        if (error.message === 'EMPTY') {
            showError('This category has no questions yet. Please choose another category.');
        } else {
            showError('Failed to load questions. Please try again or choose another category.');
        }
    }
}

// Load a category made by the admin: its name and its questions (in the order they were added)
async function loadCategoryFromFirestore(categoryId) {
    const categoryDoc = await db.collection('categories').doc(categoryId).get();

    if (!categoryDoc.exists) {
        throw new Error('Category not found');
    }
    document.getElementById('categoryName').textContent = categoryDoc.data().name;

    const snapshot = await db.collection('categories').doc(categoryId)
        .collection('questions').orderBy('order', 'asc').get();

    return snapshot.docs.map(doc => doc.data());
}

// Show the current question and its options
function loadQuestion() {
    // No more questions - finish the quiz
    if (currentQuestionIndex >= questions.length) {
        endQuiz();
        return;
    }

    const question = questions[currentQuestionIndex];

    // Question number
    document.getElementById('currentQuestion').textContent = currentQuestionIndex + 1;

    // Progress bar
    const progress = (currentQuestionIndex / questions.length) * 100;
    document.getElementById('progress').style.width = progress + '%';

    // Question text
    document.getElementById('question').textContent = question.question;

    // Options (A, B, C, D)
    const optionsContainer = document.getElementById('options');
    optionsContainer.innerHTML = '';

    const letters = ['A', 'B', 'C', 'D'];
    question.options.forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option';

        const letterSpan = document.createElement('span');
        letterSpan.className = 'option-letter';
        letterSpan.textContent = letters[index];

        // textContent keeps the option as plain text (safer than innerHTML)
        const textSpan = document.createElement('span');
        textSpan.className = 'option-text';
        textSpan.textContent = option;

        optionDiv.appendChild(letterSpan);
        optionDiv.appendChild(textSpan);
        optionDiv.addEventListener('click', () => selectOption(index, optionDiv));
        optionsContainer.appendChild(optionDiv);
    });

    // Reset the timer for this question
    timeLeft = 15;
    updateTimer();
    startTimer();

    // The Next button stays disabled until the user answers (or time runs out)
    document.getElementById('nextBtn').disabled = true;
}

// Count down every second
function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimer();

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            handleTimeout();
        }
    }, 1000);
}

// Show the time and change its color when time is low
function updateTimer() {
    const timerElement = document.getElementById('timer');
    timerElement.textContent = timeLeft;

    timerElement.classList.remove('warning', 'danger');
    if (timeLeft <= 5) {
        timerElement.classList.add('danger');
    } else if (timeLeft <= 10) {
        timerElement.classList.add('warning');
    }
}

// Time is over: lock the options and show the right answer (no point is given)
function handleTimeout() {
    const options = document.querySelectorAll('.option');
    options.forEach((opt, index) => {
        opt.classList.add('disabled');
        if (index === questions[currentQuestionIndex].correct) {
            opt.classList.add('correct');
        }
    });

    document.getElementById('nextBtn').disabled = false;
}

// The user clicked an option
function selectOption(index, optionElement) {
    // If this question is already answered, ignore the click
    if (document.querySelector('.option.correct') || document.querySelector('.option.wrong')) {
        return;
    }

    clearInterval(timerInterval);   // stop the timer

    const question = questions[currentQuestionIndex];
    const options = document.querySelectorAll('.option');

    // Lock all options
    options.forEach(opt => opt.classList.add('disabled'));

    if (index === question.correct) {
        // Right answer: green and add a point
        optionElement.classList.add('correct');
        score++;
    } else {
        // Wrong answer: red, and show the right one in green
        optionElement.classList.add('wrong');
        options[question.correct].classList.add('correct');
    }

    document.getElementById('nextBtn').disabled = false;
}

// Next button: go to the next question
document.getElementById('nextBtn').addEventListener('click', () => {
    currentQuestionIndex++;
    loadQuestion();
});

// Finish the quiz: calculate the result, save it, and open the result page
async function endQuiz() {
    clearInterval(timerInterval);

    const timeTaken = Math.floor((Date.now() - quizStartTime) / 1000);   // in seconds
    const totalQuestions = questions.length;

    const results = {
        category: document.getElementById('categoryName').textContent,
        score: score,
        totalQuestions: totalQuestions,
        correctAnswers: score,
        wrongAnswers: totalQuestions - score,
        percentage: Math.round((score / totalQuestions) * 100),
        timeTaken: timeTaken
    };

    // Keep the result for the result page
    sessionStorage.setItem('quizResults', JSON.stringify(results));

    // Save the result in Firestore: users > (user id) > results
    // (saved here only once, so the result page does not save it again)
    try {
        const user = auth.currentUser;
        if (user) {
            await db.collection('users')
                .doc(user.uid)
                .collection('results')
                .add({
                    ...results,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
            console.log('Quiz result saved to Firestore');
        }
    } catch (error) {
        // If saving fails we still show the result page
        console.error('Error saving quiz result:', error);
    }

    window.location.href = 'result.html';
}
