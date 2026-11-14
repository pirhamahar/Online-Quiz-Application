// profile.js - the profile page: show and edit personal details, change the picture

let currentUser = null;

// The grey default picture (it is the picture in the HTML before we load the real one)
const profileAvatar = document.getElementById('profileAvatar');
const defaultAvatar = profileAvatar.src;

// Check login, then load the profile
auth.onAuthStateChanged(async (user) => {
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    currentUser = user;
    await loadProfile(user);
});

// Read the user's document from Firestore and fill the page
async function loadProfile(user) {
    let data = {};

    try {
        const doc = await db.collection('users').doc(user.uid).get();
        if (doc.exists) {
            data = doc.data();
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        showMessage('error', 'Could not load your profile. Please refresh the page.');
    }

    const name = data.name || user.displayName || user.email.split('@')[0];

    // Left card
    document.getElementById('summaryName').textContent = name;
    document.getElementById('summaryEmail').textContent = user.email;
    document.getElementById('memberSince').textContent =
        new Date(user.metadata.creationTime).toLocaleDateString('en-US', {
            month: 'long', day: 'numeric', year: 'numeric'
        });

    if (data.avatar) {
        profileAvatar.src = data.avatar;
    }

    // Form
    document.getElementById('name').value = data.name || user.displayName || '';
    document.getElementById('email').value = user.email;
    document.getElementById('phone').value = data.phone || '';
    document.getElementById('city').value = data.city || '';
    document.getElementById('bio').value = data.bio || '';
    updateBioCount();
}

// Show how many characters are used in "About Me"
function updateBioCount() {
    document.getElementById('bioCount').textContent = document.getElementById('bio').value.length;
}
document.getElementById('bio').addEventListener('input', updateBioCount);

// Show a green or red message above the Save button for 4 seconds
function showMessage(type, text) {
    const errorBox = document.getElementById('errorMessage');
    const successBox = document.getElementById('successMessage');
    const box = type === 'error' ? errorBox : successBox;

    errorBox.classList.remove('show');
    successBox.classList.remove('show');

    box.textContent = text;
    box.classList.add('show');

    setTimeout(() => box.classList.remove('show'), 4000);
}

// ---------- Save the personal details ----------
document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const city = document.getElementById('city').value.trim();
    const bio = document.getElementById('bio').value.trim();

    // Check the inputs
    if (name.length < 2) {
        showMessage('error', 'Name must be at least 2 characters');
        return;
    }
    if (phone && !/^[0-9+\-\s]{7,20}$/.test(phone)) {
        showMessage('error', 'Phone can only have numbers, spaces, + and - (7 to 20 characters)');
        return;
    }

    const saveBtn = document.getElementById('saveBtn');
    saveBtn.textContent = 'Saving...';
    saveBtn.disabled = true;

    try {
        // Save in Firestore (merge keeps the other fields, like the avatar)
        await db.collection('users').doc(currentUser.uid).set({
            name: name,
            phone: phone,
            city: city,
            bio: bio,
            email: currentUser.email,
            uid: currentUser.uid
        }, { merge: true });

        // Also update the name in Firebase Auth
        await currentUser.updateProfile({ displayName: name });

        document.getElementById('summaryName').textContent = name;
        showMessage('success', 'Your profile has been updated!');
    } catch (error) {
        console.error('Error saving profile:', error);
        showMessage('error', 'Could not save your changes. Please try again.');
    }

    saveBtn.textContent = 'Save Changes';
    saveBtn.disabled = false;
});

// ---------- Change the profile picture ----------
document.getElementById('avatarInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file || !currentUser) {
        return;
    }

    profileAvatar.classList.add('uploading');   // faded while uploading

    const url = await uploadAvatar(file, currentUser.uid);   // from auth.js
    if (url) {
        profileAvatar.src = url;
        showMessage('success', 'Profile picture updated!');
    }

    profileAvatar.classList.remove('uploading');
    e.target.value = '';   // so the same file can be chosen again
});

// ---------- Remove the profile picture ----------
document.getElementById('removeAvatarBtn').addEventListener('click', async () => {
    if (!currentUser || profileAvatar.src === defaultAvatar) {
        return;
    }

    try {
        // Delete the avatar field from the user's document
        await db.collection('users').doc(currentUser.uid).set({
            avatar: firebase.firestore.FieldValue.delete()
        }, { merge: true });

        // Also try to delete the file from Storage (it is fine if there is none)
        storage.ref(`avatars/${currentUser.uid}`).delete().catch(() => {});

        profileAvatar.src = defaultAvatar;
        showMessage('success', 'Profile picture removed.');
    } catch (error) {
        console.error('Error removing avatar:', error);
        showMessage('error', 'Could not remove the picture. Please try again.');
    }
});

// ---------- Password reset email ----------
document.getElementById('resetPasswordBtn').addEventListener('click', async () => {
    if (!currentUser) {
        return;
    }

    try {
        await auth.sendPasswordResetEmail(currentUser.email);
        showMessage('success', 'Password reset link sent to ' + currentUser.email);
    } catch (error) {
        console.error('Password reset error:', error);
        showMessage('error', 'Could not send the email. Please try again later.');
    }
});

// ---------- Logout ----------
document.getElementById('logoutBtn').addEventListener('click', () => {
    auth.signOut().then(() => {
        window.location.href = 'login.html';
    });
});
