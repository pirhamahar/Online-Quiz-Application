# Online-Quiz-Application

A web-based quiz app built for the Web Engineering course (Semester V, Sukkur IBA University).
Built with HTML, CSS, vanilla JavaScript and Firebase.

## Done so far

**Part 1**
- Register, login, logout and password reset (Firebase Authentication)
- User details saved in Firestore (`users` collection)
- Light / dark theme toggle
- Home page that only logged-in users can open

**Part 2**
- 10 quiz categories on the home page
- Quiz page with 10 questions from the Open Trivia Database API
- Backup questions (`questions.js`) used when the API is not available
- 15 second timer for each question, progress bar and instant right / wrong feedback
- Result page with score, percentage, time taken and a message
- Every result is saved in Firestore (`users > (user id) > results`)

**Part 3**
- Analytics page: total quizzes, average score, best score, total time
- Score history line chart and category performance bar chart (Chart.js on canvas)
- Results history table with a category filter
- Profile picture (avatar) upload to Firebase Storage
- Download the quiz result as a PDF (jsPDF)
- Profile page: edit name, phone, city and about me, change or remove the profile picture, send a password reset email
- Full-width professional design: split-screen login, top bar, hero banner, colorful category cards with search, light / dark theme

**Part 4**
- Admin panel (only for users with `admin = true`): dashboard with usage statistics, add / edit / delete categories and questions, and a Users tab to make or remove admins
- Categories made by the admin appear on the home page after the 10 default ones, and their questions are used in the quiz
- Firestore and Storage security rules (`firestore.rules`, `storage.rules`)
- Firebase Hosting setup (`firebase.json`)

## Setup

1. Create a Firebase project and add a Web app.
2. Turn on **Authentication > Email/Password**, create a **Firestore** database and turn on **Storage**.
3. Put your Firebase config into `firebase.js`.
4. Open the project with a local server (for example the VS Code **Live Server** extension) and start from `login.html`.
5. To make the first admin: Firebase Console > Firestore > `users` > your document > **Add field** `admin` (boolean) = `true`. After that, admins can make other admins in the **Users** tab of the admin panel.
6. Paste `firestore.rules` and `storage.rules` into the **Rules** tab of Firestore and Storage, then click **Publish**.

## Deploy (Firebase Hosting)

```
npm install -g firebase-tools
firebase login
firebase deploy --only hosting
```

## Files

| File | Purpose |
|---|---|
| `index.html` | Home page with category cards, avatar and Analytics button |
| `login.html`, `register.html`, `forgot-password.html` | Account pages |
| `quiz.html`, `quiz.js` | Quiz page: loads questions, timer, scoring, saves the result |
| `questions.js` | Backup questions for all 10 categories |
| `result.html` | Result page with PDF download |
| `profile.html`, `profile.js`, `profile.css` | Profile page: personal details and profile picture |
| `analytics.html`, `analytics.js`, `analytics.css` | Analytics page: stats, charts and history table |
| `admin.html`, `admin.js`, `admin.css` | Admin panel: dashboard, categories, questions, users |
| `firestore.rules`, `storage.rules` | Security rules for Firestore and Storage |
| `firebase.json`, `.firebaserc` | Firebase Hosting settings |
| `auth.js` | Theme toggle, avatar upload, form validation, login / register / reset logic |
| `firebase.js` | Firebase config and setup |
| `style.css` | Styles for all pages, including dark theme |
