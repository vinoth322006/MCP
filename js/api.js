// js/api.js - Backend API communication

const API_BASE = "http://localhost:8000/api";

// ==================== AUTH ====================
async function verifyLLMAuth(provider, model, apiKey) {
    try {
        const response = await fetch(`${API_BASE}/auth/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                provider: provider,
                model: model,
                api_key: apiKey,
            }),
        });

        const data = await response.json();

        if (response.ok) {
            return { success: true, session_id: data.session_id };
        } else {
            return { success: false, error: data.detail || data.error || "Authentication failed" };
        }
    } catch (err) {
        return { success: false, error: `Network error: ${err.message}` };
    }
}

// ==================== CHAT ====================
async function sendChatMessage(sessionId, message, enabledServers = []) {
    return fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            session_id: sessionId,
            message: message,
            enabled_servers: enabledServers,
        }),
    });
}

// ==================== MCP MANAGEMENT ====================
async function connectMCPServer(type, name, config) {
    try {
        const payload = {
            type: type,
            name: name,
            ...config,
        };

        const response = await fetch(`${API_BASE}/mcp/connect`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (response.ok) {
            return { success: true, server_id: data.server_id, name: data.name };
        } else {
            return { success: false, error: data.detail || data.error || "Connection failed" };
        }
    } catch (err) {
        return { success: false, error: `Network error: ${err.message}` };
    }
}

async function listMCPServers() {
    try {
        const response = await fetch(`${API_BASE}/mcp/servers`);
        const data = await response.json();

        if (response.ok) {
            return data.servers || [];
        } else {
            console.error("Failed to list servers:", data);
            return [];
        }
    } catch (err) {
        console.error("Error listing MCP servers:", err);
        return [];
    }
}

async function getMCPServerTools(serverId) {
    try {
        const response = await fetch(`${API_BASE}/mcp/servers/${serverId}/tools`);
        const data = await response.json();

        if (response.ok) {
            return data.tools || [];
        } else {
            console.error("Failed to get tools:", data);
            return [];
        }
    } catch (err) {
        console.error("Error getting MCP tools:", err);
        return [];
    }
}

async function removeMCPServer(serverId) {
    try {
        const response = await fetch(`${API_BASE}/mcp/servers/${serverId}`, {
            method: "DELETE",
        });

        if (response.ok) {
            return { success: true };
        } else {
            const data = await response.json();
            return { success: false, error: data.detail || data.error || "Removal failed" };
        }
    } catch (err) {
        return { success: false, error: `Network error: ${err.message}` };
    }
}

// ==================== HEALTH CHECK ====================
async function checkBackendHealth() {
    try {
        const response = await fetch(`${API_BASE.replace("/api", "")}/health`);
        return response.ok;
    } catch (err) {
        return false;
    }
}
