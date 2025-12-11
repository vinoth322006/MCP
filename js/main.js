// js/main.js - Application initialization

console.log("🚀 Unified AI + MCP Chat Frontend v1.0");
console.log("📡 API Base:", API_BASE);

// Initialize app on load
document.addEventListener("DOMContentLoaded", () => {
    console.log("✅ Application initialized");
    
    // Log startup info
    console.log("Frontend ready and waiting for user input...");
    console.log("Features:");
    console.log("  • Pure AI chat (no MCP required)");
    console.log("  • Dynamic MCP server management");
    console.log("  • Streaming chat responses");
    console.log("  • Multi-provider LLM support (Anthropic, OpenAI, Google)");
});

// Error boundary for unhandled errors
window.addEventListener("error", (event) => {
    console.error("❌ Unhandled error:", event.error);
    const chatArea = document.getElementById("chat-area");
    if (chatArea) {
        const errorDiv = document.createElement("div");
        errorDiv.className = "alert alert-error";
        errorDiv.textContent = `❌ Error: ${event.error.message}`;
        chatArea.appendChild(errorDiv);
    }
});
