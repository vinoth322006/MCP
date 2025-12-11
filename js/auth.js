// js/auth.js - Authentication and session management

let currentSession = null;

const MODEL_CONFIGS = {
    anthropic: [
        "claude-3-5-sonnet-20241022",
        "claude-3-5-haiku-20241022",
        "claude-3-opus-20240229",
        "claude-3-sonnet-20240229",
    ],
    openai: [
        "gpt-4-turbo",
        "gpt-4-turbo-preview",
        "gpt-4",
        "gpt-3.5-turbo",
    ],
    gemini: [
        "gemini-2.0-flash",
        "gemini-1.5-pro",
        "gemini-1.5-flash",
    ],
};

function updateModels() {
    const provider = document.getElementById("provider-select").value;
    const models = MODEL_CONFIGS[provider] || [];
    const modelSelect = document.getElementById("settings-model-select");

    modelSelect.innerHTML = models
        .map((m) => `<option value="${m}">${m}</option>`)
        .join("");
}

function openSettingsModal() {
    document.getElementById("settings-modal").classList.add("active");
    updateModels();
}

function closeSettingsModal() {
    document.getElementById("settings-modal").classList.remove("active");
}

async function verifyAuth(event) {
    event.preventDefault();

    const provider = document.getElementById("provider-select").value;
    const model = document.getElementById("settings-model-select").value;
    const apiKey = document.getElementById("api-key-input").value;

    if (!apiKey) {
        showAuthError("API key is required");
        return;
    }

    const sendBtn = document.querySelector("#settings-modal button[type='submit']");
    sendBtn.disabled = true;
    sendBtn.textContent = "Verifying...";

    const result = await verifyLLMAuth(provider, model, apiKey);

    if (result.success) {
        currentSession = {
            session_id: result.session_id,
            provider: provider,
            model: model,
        };

        // Update UI
        document.getElementById("message-input").disabled = false;
        document.getElementById("send-btn").disabled = false;
        document.getElementById("model-select").value = model;

        // Show success status
        const authStatus = document.getElementById("auth-status");
        authStatus.innerHTML = `
            <div class="alert alert-success">
                ✅ Connected to <strong>${provider.toUpperCase()}</strong> • <strong>${model}</strong>
            </div>
        `;

        closeSettingsModal();
        clearAuthError();
    } else {
        showAuthError(result.error);
    }

    sendBtn.disabled = false;
    sendBtn.textContent = "Verify & Connect";
}

function showAuthError(message) {
    const errorDiv = document.getElementById("auth-error");
    errorDiv.textContent = "❌ " + message;
    errorDiv.style.display = "block";
}

function clearAuthError() {
    const errorDiv = document.getElementById("auth-error");
    errorDiv.style.display = "none";
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
    updateModels();

    // Disable chat input initially
    document.getElementById("message-input").disabled = true;
    document.getElementById("send-btn").disabled = true;

    // Show initial prompt
    const authStatus = document.getElementById("auth-status");
    authStatus.innerHTML = `
        <div class="alert alert-info">
            ℹ️ Click <strong>⚙️ Settings</strong> to configure your LLM API key
        </div>
    `;

    // Check backend health
    checkBackendHealth().then((isHealthy) => {
        if (!isHealthy) {
            authStatus.innerHTML = `
                <div class="alert alert-error">
                    ⚠️ Backend not responding. Make sure the server is running on http://localhost:8000
                </div>
            `;
        }
    });
});
