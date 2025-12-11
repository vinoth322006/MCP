# Unified AI + MCP Backend

FastAPI server that powers the Unified AI + MCP Chat frontend.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd unified-ai-mcp-backend
pip install -r requirements.txt
```

### 2. Run the Backend

```bash
python main.py
```

You should see:

```
INFO:     Application startup complete
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### 3. Test Backend

Open in browser or curl:

```bash
curl http://localhost:8000/health
# Response: {"status":"ok","message":"Backend is running"}
```

### 4. Connect Frontend

Now open your frontend (`http://localhost:3000`) and:
1. Click **⚙️ Settings**
2. Add your LLM API key
3. Start chatting!

## 📁 Project Structure

```
unified-ai-mcp-backend/
├── main.py                 # FastAPI app & endpoints
├── requirements.txt        # Python dependencies
├── utils/
│   ├── logger.py          # Logging setup
│   └── mcp_client.py      # MCP client (stdio & HTTP)
├── routes/                # (future) Modular routes
├── services/              # (future) Business logic
└── README.md
```

## 🔌 API Endpoints

### Health
- `GET /health` - Backend health check

### Authentication
- `POST /api/auth/verify` - Verify API key, create session
  - Body: `{provider, model, api_key}`
  - Response: `{session_id}`

### Chat
- `POST /api/chat` - Send message (streaming)
  - Body: `{session_id, message, enabled_servers}`
  - Response: NDJSON stream (tokens + tool calls)

### MCP Management
- `POST /api/mcp/connect` - Add MCP server
- `GET /api/mcp/servers` - List servers
- `DELETE /api/mcp/servers/{id}` - Remove server
- `GET /api/mcp/servers/{id}/tools` - Get tools

## 🛠️ Current Status

This is a **minimal working backend** that:
- ✅ Handles authentication
- ✅ Streams chat responses
- ✅ Manages MCP connections
- ⚠️ Uses dummy LLM responses (no real API calls yet)
- ⚠️ Uses in-memory storage (lost on restart)

## 🚀 Next Steps (Production)

To make this production-ready:

1. **Implement Real LLM Calls**
   - Add actual Anthropic/OpenAI/Gemini SDK calls
   - Implement function calling for tool use
   - Add streaming token parsing

2. **Implement MCP Integration**
   - Use `StdioMCPClient` in `utils/mcp_client.py`
   - Dynamically load and call MCP tools
   - Handle tool results in agent loop

3. **Add Database**
   - Replace in-memory `SESSIONS` and `MCP_SERVERS`
   - Use SQLAlchemy + PostgreSQL
   - Persist chat history

4. **Add Security**
   - Implement proper authentication (JWT)
   - Encrypt stored API keys
   - Add rate limiting
   - Add HTTPS in production

5. **Error Handling**
   - Add comprehensive try-catch blocks
   - Return meaningful error messages
   - Log all errors

## 📝 Example Usage

### 1. Authenticate

```bash
curl -X POST http://localhost:8000/api/auth/verify \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "anthropic",
    "model": "claude-3-5-sonnet-20241022",
    "api_key": "sk-ant-..."
  }'

# Response:
# {"session_id": "abc123..."}
```

### 2. Send Message

```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "abc123...",
    "message": "Hello!",
    "enabled_servers": []
  }'

# Streams NDJSON responses
```

### 3. Add MCP Server

```bash
curl -X POST http://localhost:8000/api/mcp/connect \
  -H "Content-Type: application/json" \
  -d '{
    "type": "stdio",
    "name": "unstop",
    "command": "uv",
    "args": ["run", "unstop_server.py"]
  }'

# Response:
# {"server_id": "xyz789...", "name": "unstop", "type": "stdio"}
```

## ⚠️ Important

This starter backend is designed to:
- ✅ Validate the architecture
- ✅ Work with the frontend immediately
- ✅ Demonstrate the flow

It needs enhancement for production use. See "Next Steps" above.

## 🐛 Troubleshooting

### Port 8000 already in use

```bash
# Use a different port
python -c "import uvicorn; uvicorn.run('main:app', host='0.0.0.0', port=8001)"

# Then update frontend API_BASE in js/api.js
```

### Frontend can't connect

- Check backend is running: `curl http://localhost:8000/health`
- Check CORS is enabled (it is by default)
- Check browser console for errors (F12)

### Streaming not working

- Ensure your HTTP client supports streaming
- Browser fetch API handles it automatically
- Check the response headers have `Transfer-Encoding: chunked`

## 📖 Architecture

```
Frontend (React/Vanilla JS)
        ↓ (HTTP)
FastAPI Backend
        ├── Session Manager (in-memory)
        ├── LLM Router (future: real API calls)
        ├── MCP Client Manager
        └── Agent Loop (future: LLM tool use)
        ↓
LLM APIs (Anthropic, OpenAI, Google)
MCP Servers (Unstop, Files, Custom)
```

---

Made for the AI + MCP community ❤️
