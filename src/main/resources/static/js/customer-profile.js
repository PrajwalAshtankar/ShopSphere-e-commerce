
let originalProfile = null;

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("profileForm")
        .addEventListener("submit", saveProfile);

    loadProfile();
});

function getToken() {
    return localStorage.getItem("jwtToken");
}

function getHeaders() {
    const token = getToken();

    if (!token) {
        throw new Error("Please login to access your profile.");
    }

    return {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
    };
}

// Load customer profile
async function loadProfile() {

    const token = getToken();

    if (!token) {
        window.location.href = "/login";
        return;
    }

    try {
        const response = await fetch("/api/profile", {
            method: "GET",
            headers: getHeaders()
        });

        if (!response.ok) {
            throw new Error("Unable to load your profile.");
        }

        const profile = await response.json();

        originalProfile = { ...profile };

        displayProfile(profile);

        document.getElementById("editProfileBtn").disabled = false;

    } catch (error) {
        showAlert(error.message, "danger");
    }
}

// Display profile information
function displayProfile(profile) {

    document.getElementById("fullName").value =
        profile.fullName || "";

    document.getElementById("email").value =
        profile.email || "";

    document.getElementById("mobileNumber").value =
        profile.mobileNumber || "";

    document.getElementById("profileDisplayName").textContent =
        profile.fullName || "Customer";

    document.getElementById("profileAvatar").textContent =
        profile.fullName
            ? profile.fullName.trim().charAt(0).toUpperCase()
            : "U";

    document.getElementById("profileRole").textContent =
        profile.role || "CUSTOMER";

    document.getElementById("createdAt").value =
        profile.createdAt
            ? new Date(profile.createdAt).toLocaleDateString("en-IN")
            : "-";
}

// Enable editing
function enableProfileEditing() {

    ["fullName", "email", "mobileNumber"].forEach(id => {
        document.getElementById(id).disabled = false;
    });

    document.getElementById("editProfileBtn").classList.add("d-none");
    document.getElementById("saveProfileBtn").classList.remove("d-none");
    document.getElementById("cancelProfileBtn").classList.remove("d-none");
}

// Cancel editing
function cancelProfileEditing() {

    if (originalProfile) {
        displayProfile(originalProfile);
    }

    disableProfileEditing();
    clearAlert();
}

// Disable editing
function disableProfileEditing() {

    ["fullName", "email", "mobileNumber"].forEach(id => {
        document.getElementById(id).disabled = true;
    });

    document.getElementById("editProfileBtn").classList.remove("d-none");
    document.getElementById("saveProfileBtn").classList.add("d-none");
    document.getElementById("cancelProfileBtn").classList.add("d-none");
}

// Save profile
async function saveProfile(event) {

    event.preventDefault();

    const form = document.getElementById("profileForm");

    if (!form.reportValidity()) {
        return;
    }

    const saveButton = document.getElementById("saveProfileBtn");

    const profileData = {
        fullName: document.getElementById("fullName").value.trim(),
        email: document.getElementById("email").value.trim(),
        mobileNumber: document.getElementById("mobileNumber").value.trim()
    };

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {

        const response = await fetch("/api/profile", {
            method: "PUT",
            headers: getHeaders(),
            body: JSON.stringify(profileData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || data.error || "Profile update failed."
            );
        }

        // Replace old JWT with the newly generated JWT
        if (data.token) {
            localStorage.setItem("jwtToken", data.token);
        }

        originalProfile = { ...data.profile };

        displayProfile(data.profile);

        disableProfileEditing();

        showAlert(
            data.message || "Profile updated successfully!",
            "success"
        );

    } catch (error) {

        showAlert(error.message, "danger");

    } finally {

        saveButton.disabled = false;
        saveButton.textContent = "Save Changes";
    }
}

// Display messages
function showAlert(message, type) {

    const alert = document.getElementById("profileAlert");

    alert.className = `alert alert-${type}`;
    alert.textContent = message;
}

function clearAlert() {

    const alert = document.getElementById("profileAlert");

    alert.className = "alert d-none";
    alert.textContent = "";
}
