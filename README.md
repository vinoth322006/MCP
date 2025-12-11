# Unified AI + MCP Chat Frontend

A modern, feature-rich chat interface supporting any LLM provider with optional MCP (Model Context Protocol) server integration.

## ✨ Features

- 🤖 **Multi-Provider LLM Support**: Anthropic (Claude), OpenAI (GPT), Google (Gemini)
- 🔧 **Dynamic MCP Management**: Add/remove any MCP server at runtime
- 💬 **Perplexity-style UI**: Clean, modern chat interface
- 🔄 **Streaming Responses**: Real-time token streaming
- 🛠️ **Tool Visibility**: See all MCP tool calls and results
- 🚀 **Pure AI Mode**: Works without any MCP servers
- 📱 **Responsive Design**: Mobile-friendly interface

## 📁 Project Structure

```
unified-ai-mcp-frontend/
├── index.html                   # Main entry point
├── css/
│   └── style.css                # Complete styling
├── js/
│   ├── main.js                  # App initialization
│   ├── api.js                   # Backend API calls
│   ├── auth.js                  # Authentication & session
│   ├── mcp.js                   # MCP server management
│   ├── chat.js                  # Chat logic & streaming
│   └── ui.js                    # UI utilities
├── assets/                      # Images, icons (optional)
├── archive/                     # Legacy/alternate HTML shells
│   ├── index-alt.html           # Same layout as main, kept for reference
│   └── unified-frontend-prototype.html # Older prototype layout
└── README.md                    # This file
```

## 🚀 Quick Start

### 1. Open in Browser

Simply open `index.html` in your web browser:

```bash
# Option 1: Double-click the file
# Option 2: Use Python's built-in server
python -m http.server 3000

# Then open: http://localhost:3000
```

### 2. Configure LLM API

1. Click **⚙️ Settings** button (top-right)
2. Select your LLM provider (Anthropic, OpenAI, or Google)
3. Paste your API key
4. Click "Verify & Connect"

### 3. Start Chatting

Once verified, type your message and press Enter!

### 4. (Optional) Add MCP Servers

To add MCP capabilities:

1. Click **+ Add Server** in the left sidebar
2. Enter server details:
   - **Name**: e.g., "unstop", "files", "github"
   - **Type**: "Stdio" for local servers, "HTTP" for remote
   - **Command & Args**: e.g., `uv`, `["run", "server.py"]`
3. Click "Connect"
4. Enable the server in chat by:
   - Toggling "Use Tools" in the toolbar
   - Selecting the server in "Enabled MCP Servers"

## 🔌 Backend API Requirements

The frontend expects a FastAPI backend running on `http://localhost:8000/api` with these endpoints:

### Auth
- `POST /auth/verify` - Verify API key and create session

### Chat
- `POST /chat` - Send message with optional MCP tools (streaming response)

### MCP Management
- `POST /mcp/connect` - Add MCP server
- `GET /mcp/servers` - List connected servers
- `DELETE /mcp/servers/{id}` - Remove server
- `GET /mcp/servers/{id}/tools` - Get tools from server

### Health
- `GET /health` - Backend health check

## 🎨 Customization

### Change Colors

Edit `css/style.css` and modify the `:root` CSS variables:

```css
:root {
    --color-primary: #3b82f6;      /* Change button color */
    --color-bg: #0f172a;           /* Change background */
    --color-text: #e2e8f0;         /* Change text color */
    /* ... more variables ... */
}
```

### Change API Base URL

Edit `js/api.js` and modify:

```javascript
const API_BASE = "http://localhost:8000/api";
```

## 🔒 Security Notes

- API keys are **NOT** stored in local storage (kept only in memory per session)
- Keys are **NOT** sent to any external service except the LLM provider
- All communication with backend is over HTTP locally (use HTTPS in production)
- MCP servers run locally and don't expose credentials

## 📱 Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ⚠️ Responsive UI works but small screens may be crowded

## 🐛 Troubleshooting

### "Backend not responding" message

- Check if FastAPI backend is running on `http://localhost:8000`
- Check browser console (F12 → Console tab) for errors

### Can't connect to MCP server

- Verify the command is correct (e.g., `uv` is in your PATH)
- Check if the server script path is correct
- For stdio servers, verify the JSON args are valid

### Messages not streaming

- Check that the backend is returning streaming responses
- Verify the session is still active (re-authenticate if needed)

## 📖 Usage Examples

### Pure AI Chat (No MCP)

1. Set up LLM settings
2. Don't add any MCP servers
3. Chat normally

### With MCP Tools

1. Set up LLM settings
2. Add MCP servers via the sidebar
3. Toggle "Use Tools" in toolbar
4. Select which servers to use
5. Chat - the LLM will use tools as needed

### Example Prompts

```
# With Unstop MCP server connected:
"Find me the top 5 AI hackathons on Unstop and suggest the best one"

# With Files MCP server:
"Analyze the contents of my project and suggest improvements"

# Pure AI:
"Explain quantum computing in simple terms"
```

## 📝 License

MIT License - feel free to modify and distribute

## 🤝 Contributing

Want to improve this frontend? Feel free to:
1. Report issues
2. Suggest new features
3. Submit pull requests

---

**Made with ❤️ for the AI + MCP community**
