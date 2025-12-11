"""Unified MCP Client for Stdio and HTTP transports"""

import subprocess
import json
import threading
import queue
import uuid
import sys
from typing import Any, Dict, Optional
from .logger import get_logger

logger = get_logger("mcp_client")

class StdioMCPClient:
    """MCP Client for stdio-based servers"""
    
    def __init__(self, server_id: str, command: str, args: list):
        self.server_id = server_id
        self.command = command
        self.args = args
        self.process = None
        self.response_queue = queue.Queue()
        self.request_id = 0
        self.pending_requests = {}
        
    def start(self):
        """Start the MCP server and initialize"""
        try:
            logger.info(f"[{self.server_id}] Starting stdio MCP server: {self.command} {self.args}")
            
            self.process = subprocess.Popen(
                [self.command] + self.args,
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                bufsize=1,
            )
            
            # Start reader thread
            self.reader_thread = threading.Thread(target=self._read_responses, daemon=True)
            self.reader_thread.start()
            
            # Initialize MCP
            self._initialize()
            logger.info(f"[{self.server_id}] MCP server initialized")
            
        except Exception as e:
            logger.error(f"[{self.server_id}] Failed to start server: {e}")
            raise
    
    def _read_responses(self):
        """Read responses from server"""
        try:
            for line in self.process.stdout:
                try:
                    msg = json.loads(line)
                    self.response_queue.put(msg)
                except json.JSONDecodeError:
                    logger.warning(f"[{self.server_id}] Invalid JSON: {line}")
        except Exception as e:
            logger.error(f"[{self.server_id}] Reader error: {e}")
    
    def _send_request(self, method: str, params: Dict[str, Any]) -> Dict:
        """Send a request and wait for response"""
        self.request_id += 1
        rid = self.request_id
        
        request = {
            "jsonrpc": "2.0",
            "id": rid,
            "method": method,
            "params": params
        }
        
        try:
            self.process.stdin.write(json.dumps(request) + "\n")
            self.process.stdin.flush()
            
            # Wait for response with timeout
            timeout = 30
            start_time = __import__('time').time()
            
            while __import__('time').time() - start_time < timeout:
                try:
                    msg = self.response_queue.get(timeout=1)
                    if msg.get("id") == rid:
                        return msg
                    else:
                        # Put back if not for us
                        self.response_queue.put(msg)
                except queue.Empty:
                    continue
            
            raise TimeoutError(f"No response after {timeout}s")
            
        except Exception as e:
            logger.error(f"[{self.server_id}] Request error: {e}")
            raise
    
    def _initialize(self):
        """Initialize MCP connection"""
        return self._send_request("initialize", {
            "protocolVersion": "2024-11-05",
            "capabilities": {},
            "clientInfo": {
                "name": "unified-mcp-client",
                "version": "1.0"
            }
        })
    
    def list_tools(self) -> list:
        """List available tools"""
        try:
            resp = self._send_request("tools/list", {})
            return resp.get("result", {}).get("tools", [])
        except Exception as e:
            logger.error(f"[{self.server_id}] Failed to list tools: {e}")
            return []
    
    def call_tool(self, name: str, arguments: Dict) -> Dict:
        """Call a tool"""
        try:
            resp = self._send_request("tools/call", {
                "name": name,
                "arguments": arguments
            })
            
            if "result" in resp:
                return resp["result"]
            elif "error" in resp:
                return {"error": resp["error"]}
            else:
                return resp
                
        except Exception as e:
            logger.error(f"[{self.server_id}] Tool call error: {e}")
            return {"error": str(e)}
    
    def stop(self):
        """Stop the server"""
        if self.process:
            try:
                self.process.terminate()
                self.process.wait(timeout=5)
            except:
                self.process.kill()
            logger.info(f"[{self.server_id}] Server stopped")


class HttpMCPClient:
    """MCP Client for HTTP/SSE-based servers (future implementation)"""
    
    def __init__(self, server_id: str, url: str):
        self.server_id = server_id
        self.url = url
        
    def start(self):
        logger.info(f"[{self.server_id}] HTTP MCP client (not yet implemented)")
        
    def list_tools(self) -> list:
        # TODO: Implement HTTP/SSE client
        return []
    
    def call_tool(self, name: str, arguments: Dict) -> Dict:
        # TODO: Implement HTTP/SSE client
        return {"error": "HTTP MCP client not implemented"}
    
    def stop(self):
        pass
