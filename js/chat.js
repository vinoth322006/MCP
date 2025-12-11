// js/chat.js - Chat and messaging logic

let useToolsEnabled = false;
let chatHistory = [];

function toggleTools() {
    useToolsEnabled = !useToolsEnabled;
    const toggle = document.getElementById("use-tools-toggle");
    toggle.classList.toggle("active", useToolsEnabled);

    const enabledSelect = document.getElementById("enabled-servers-select");
    enabledSelect.disabled = !useToolsEnabled;
}

async function sendMessage() {
    if (!currentSession) {
        alert("Please configure LLM settings first (⚙️ Settings button)");
        return;
    }

    const input = document.getElementById("message-input");
    const message = input.value.trim();

    if (!message) return;

    // Disable input while sending
    input.disabled = true;
    document.getElementById("send-btn").disabled = true;

    // Add user message to UI
    addMessageToChat("user", message);
    chatHistory.push({ role: "user", content: message });
    input.value = "";

    // Get enabled servers if tools are enabled
    let enabledServers = [];
    if (useToolsEnabled) {
        const select = document.getElementById("enabled-servers-select");
        enabledServers = Array.from(select.selectedOptions).map((opt) => opt.value);
    }

    // Send to backend
    try {
        const response = await sendChatMessage(
            currentSession.session_id,
            message,
            enabledServers
        );

        if (!response.ok) {
            const error = await response.text();
            addMessageToChat("assistant", `❌ Error: ${error}`);
            input.disabled = false;
            document.getElementById("send-btn").disabled = false;
            return;
        }

        // Stream response
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let assistantMessage = "";
        let assistantDiv = null;

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split("\n");

            for (const line of lines) {
                if (!line.trim()) continue;

                try {
                    const event = JSON.parse(line);

                    if (event.type === "token") {
                        // Streaming text token
                        if (!assistantDiv) {
                            assistantDiv = addMessageToChat("assistant", "");
                        }
                        assistantMessage += event.content;
                        assistantDiv.querySelector(".message-bubble").textContent = assistantMessage;
                    } else if (event.type === "tool_call") {
                        // Tool call event
                        if (assistantDiv) {
                            const bubble = assistantDiv.querySelector(".message-bubble");
                            const toolInfo = `
                                <div class="tool-call">
                                    🔧 <strong>${event.tool}</strong><br/>
                                    Args: <code>${JSON.stringify(event.arguments).substring(0, 80)}</code>
                                </div>
                            `;
                            bubble.innerHTML += toolInfo;
                        }
                    } else if (event.type === "tool_result") {
                        // Tool result
                        if (assistantDiv) {
                            const bubble = assistantDiv.querySelector(".message-bubble");
                            const resultInfo = `
                                <div class="tool-call tool-result">
                                    ✅ <strong>${event.tool}</strong><br/>
                                    <code>${JSON.stringify(event.result).substring(0, 80)}...</code>
                                </div>
                            `;
                            bubble.innerHTML += resultInfo;
                        }
                    } else if (event.type === "done") {
                        // Message complete
                        break;
                    }
                } catch (e) {
                    // Not valid JSON, skip
                }
            }
        }

        if (assistantMessage) {
            chatHistory.push({ role: "assistant", content: assistantMessage });
        }
    } catch (error) {
        addMessageToChat("assistant", `❌ Error: ${error.message}`);
    }

    input.disabled = false;
    document.getElementById("send-btn").disabled = false;
    input.focus();
}

function addMessageToChat(role, content) {
    const chatArea = document.getElementById("chat-area");

    // Remove welcome message on first message
    const welcomeMsg = chatArea.querySelector(".welcome-message");
    if (welcomeMsg && role === "user") {
        welcomeMsg.remove();
    }

    const messageDiv = document.createElement("div");
    messageDiv.className = `message ${role}`;

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.innerHTML = content; // Use innerHTML to support tool call HTML

    messageDiv.appendChild(bubble);
    chatArea.appendChild(messageDiv);

    // Auto scroll to bottom
    chatArea.scrollTop = chatArea.scrollHeight;

    return messageDiv;
}

// Initialize chat event listeners
document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("message-input");

    if (input) {
        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }
});
