// js/mcp.js - MCP server management

let mcpServers = [];

function openMCPModal() {
    document.getElementById("mcp-modal").classList.add("active");
}

function closeMCPModal() {
    document.getElementById("mcp-modal").classList.remove("active");
    resetMCPForm();
}

function updateMCPTypeFields() {
    const type = document.getElementById("mcp-type").value;
    const stdioFields = document.getElementById("stdio-fields");
    const httpFields = document.getElementById("http-fields");

    if (type === "stdio") {
        stdioFields.style.display = "block";
        httpFields.style.display = "none";
    } else {
        stdioFields.style.display = "none";
        httpFields.style.display = "block";
    }
}

async function connectMCPServer(event) {
    event.preventDefault();

    const type = document.getElementById("mcp-type").value;
    const name = document.getElementById("mcp-name").value;

    let config = {};

    if (type === "stdio") {
        const command = document.getElementById("mcp-command").value;
        const argsStr = document.getElementById("mcp-args").value;

        try {
            const args = JSON.parse(argsStr);
            config = { command, args };
        } catch (e) {
            showMCPError("Invalid JSON format for arguments");
            return;
        }
    } else {
        const url = document.getElementById("mcp-url").value;
        config = { url };
    }

    const connectBtn = document.querySelector("#mcp-modal button[type='submit']");
    connectBtn.disabled = true;
    connectBtn.textContent = "Connecting...";

    const result = await connectMCPServer(type, name, config);

    if (result.success) {
        // Refresh server list
        await refreshMCPServers();
        closeMCPModal();
        clearMCPError();
    } else {
        showMCPError(result.error);
    }

    connectBtn.disabled = false;
    connectBtn.textContent = "Connect";
}

async function refreshMCPServers() {
    mcpServers = await listMCPServers();
    renderMCPList();
    updateEnabledServersSelect();
}

function renderMCPList() {
    const container = document.getElementById("mcp-list");

    if (mcpServers.length === 0) {
        container.innerHTML = `<div class="empty-state">No MCP servers connected yet</div>`;
        return;
    }

    container.innerHTML = mcpServers
        .map(
            (server) => `
        <div class="mcp-item">
            <div class="mcp-item-header">
                <div>
                    <div class="mcp-item-name">${server.name}</div>
                    <div class="mcp-item-type">${server.type}</div>
                </div>
            </div>
            <div class="mcp-item-actions">
                <button class="btn-secondary" onclick="viewMCPTools('${server.server_id}')" title="View tools">
                    📋 Tools
                </button>
                <button class="btn-secondary" style="color: #ef4444;" onclick="removeMCPServerUI('${server.server_id}', '${server.name}')" title="Remove">
                    🗑️ Remove
                </button>
            </div>
        </div>
    `
        )
        .join("");
}

function updateEnabledServersSelect() {
    const select = document.getElementById("enabled-servers-select");

    if (mcpServers.length === 0) {
        select.disabled = true;
        select.innerHTML = `<option>No servers connected</option>`;
        return;
    }

    select.disabled = false;
    select.innerHTML = mcpServers
        .map((server) => `<option value="${server.server_id}">${server.name}</option>`)
        .join("");
}

async function viewMCPTools(serverId) {
    const server = mcpServers.find((s) => s.server_id === serverId);
    if (!server) return;

    const tools = await getMCPServerTools(serverId);

    if (tools.length === 0) {
        alert(`Server "${server.name}" has no tools available.`);
        return;
    }

    const toolsList = tools
        .map((t) => `• ${t.name}: ${t.description || "No description"}`)
        .join("\n");

    alert(`Tools in "${server.name}":\n\n${toolsList}`);
}

async function removeMCPServerUI(serverId, serverName) {
    if (!confirm(`Remove MCP server "${serverName}"?`)) {
        return;
    }

    const result = await removeMCPServer(serverId);

    if (result.success) {
        await refreshMCPServers();
    } else {
        alert(`Error removing server: ${result.error}`);
    }
}

function showMCPError(message) {
    const errorDiv = document.getElementById("mcp-error");
    errorDiv.textContent = "❌ " + message;
    errorDiv.style.display = "block";
}

function clearMCPError() {
    const errorDiv = document.getElementById("mcp-error");
    errorDiv.style.display = "none";
}

function resetMCPForm() {
    document.getElementById("mcp-name").value = "";
    document.getElementById("mcp-command").value = "";
    document.getElementById("mcp-args").value = '["run", "server.py"]';
    document.getElementById("mcp-url").value = "";
    clearMCPError();
}

// Load MCP servers on page load
document.addEventListener("DOMContentLoaded", async () => {
    await refreshMCPServers();
});
