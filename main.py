"""
Unified AI + MCP Backend
FastAPI server supporting any LLM provider with optional MCP server integration
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import uuid
import json
import asyncio
from typing import List, Optional, Dict, Any

from utils.logger import get_logger

logger = get_logger("main")

# ==================== MODELS ====================
class AuthRequest(BaseModel):
    provider: str
    model: str
    api_key: str

class ChatRequest(BaseModel):
    session_id: str
    message: str
    enabled_servers: List[str] = []

class MCPConnectRequest(BaseModel):
    type: str  # "stdio" or "http"
    name: str
    command: Optional[str] = None
    args: Optional[List[str]] = None
    url: Optional[str] = None

# ==================== STORAGE ====================
# In-memory storage (replace with DB in production)
SESSIONS: Dict[str, Dict[str, Any]] = {}
MCP_SERVERS: Dict[str, Dict[str, Any]] = {}

# ==================== FASTAPI APP ====================
app = FastAPI(title="Unified AI + MCP Backend", version="1.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== ENDPOINTS ====================

@app.get("/health")
async def health():
    """Health check"""
    return {"status": "ok", "message": "Backend is running"}

# ==================== AUTH ENDPOINTS ====================

@app.post("/api/auth/verify")
async def verify_auth(request: AuthRequest):
    """Verify LLM API key and create session"""
    try:
        logger.info(f"Auth request: provider={request.provider}, model={request.model}")
        
        # For now, just verify the key is not empty
        # In production, make a test request to the LLM provider
        if not request.api_key:
            raise HTTPException(status_code=400, detail="API key is required")
        
        # Create session
        session_id = str(uuid.uuid4())
        SESSIONS[session_id] = {
            "provider": request.provider,
            "model": request.model,
            "api_key": request.api_key,
            "chat_history": [],
            "mcp_servers": []
        }
        
        logger.info(f"Session created: {session_id}")
        return {"session_id": session_id}
        
    except Exception as e:
        logger.error(f"Auth error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

# ==================== CHAT ENDPOINTS ====================

@app.post("/api/chat")
async def chat(request: ChatRequest):
    """Send chat message with optional MCP tools"""
    try:
        # Validate session
        if request.session_id not in SESSIONS:
            raise HTTPException(status_code=401, detail="Invalid session")
        
        session = SESSIONS[request.session_id]
        logger.info(f"Chat message from {session['provider']}: {request.message[:50]}...")
        
        # Stream response
        async def generate():
            # For now, just echo the message back
            # In production, call the actual LLM
            
            response = f"[{session['provider']}] You said: {request.message}"
            
            # Stream tokens
            for char in response:
                event = json.dumps({"type": "token", "content": char})
                yield event + "\n"
            
            # End of message
            yield json.dumps({"type": "done"}) + "\n"
        
        return StreamingResponse(generate(), media_type="application/x-ndjson")
        
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ==================== MCP MANAGEMENT ENDPOINTS ====================

@app.post("/api/mcp/connect")
async def connect_mcp(request: MCPConnectRequest):
    """Connect to an MCP server"""
    try:
        logger.info(f"Connecting to MCP server: {request.name} (type={request.type})")
        
        server_id = str(uuid.uuid4())
        MCP_SERVERS[server_id] = {
            "name": request.name,
            "type": request.type,
            "command": request.command,
            "args": request.args,
            "url": request.url,
        }
        
        logger.info(f"MCP server connected: {server_id}")
        return {
            "server_id": server_id,
            "name": request.name,
            "type": request.type
        }
        
    except Exception as e:
        logger.error(f"MCP connect error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/mcp/servers")
async def list_mcp_servers():
    """List connected MCP servers"""
    try:
        servers = [
            {
                "server_id": sid,
                "name": server["name"],
                "type": server["type"]
            }
            for sid, server in MCP_SERVERS.items()
        ]
        return {"servers": servers}
        
    except Exception as e:
        logger.error(f"List servers error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/mcp/servers/{server_id}")
async def remove_mcp_server(server_id: str):
    """Remove an MCP server"""
    try:
        if server_id not in MCP_SERVERS:
            raise HTTPException(status_code=404, detail="Server not found")
        
        del MCP_SERVERS[server_id]
        logger.info(f"MCP server removed: {server_id}")
        return {"status": "ok"}
        
    except Exception as e:
        logger.error(f"Remove server error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/mcp/servers/{server_id}/tools")
async def get_mcp_tools(server_id: str):
    """Get tools from an MCP server"""
    try:
        if server_id not in MCP_SERVERS:
            raise HTTPException(status_code=404, detail="Server not found")
        
        # For now, return dummy tools
        # In production, actually query the MCP server
        tools = [
            {
                "name": "example_tool",
                "description": "An example tool",
                "input_schema": {}
            }
        ]
        
        return {"tools": tools}
        
    except Exception as e:
        logger.error(f"Get tools error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ==================== RUN ====================
if __name__ == "__main__":
    import uvicorn
    logger.info("Starting Unified AI + MCP Backend on http://localhost:8000")
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info"
    )
