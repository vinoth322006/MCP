// js/ui.js - UI utilities and helpers

// ==================== MODAL UTILITIES ====================
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove("active");
    }
}

// Close modal when clicking outside
document.addEventListener("click", (event) => {
    const modals = document.querySelectorAll(".modal.active");

    modals.forEach((modal) => {
        if (event.target === modal) {
            modal.classList.remove("active");
        }
    });
});

// Close modal on Escape key
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        document.querySelectorAll(".modal.active").forEach((modal) => {
            modal.classList.remove("active");
        });
    }
});

// ==================== FORMATTING UTILITIES ====================
function formatJson(obj) {
    return JSON.stringify(obj, null, 2);
}

function truncate(text, length = 50) {
    return text.length > length ? text.substring(0, length) + "..." : text;
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// ==================== NOTIFICATION UTILITIES ====================
function showNotification(message, type = "info") {
    const notification = document.createElement("div");
    notification.className = `alert alert-${type}`;
    notification.textContent = message;
    notification.style.position = "fixed";
    notification.style.top = "20px";
    notification.style.right = "20px";
    notification.style.zIndex = "2000";
    notification.style.maxWidth = "300px";

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// ==================== INITIALIZATION ====================
document.addEventListener("DOMContentLoaded", () => {
    console.log("✅ UI utilities loaded");
});
