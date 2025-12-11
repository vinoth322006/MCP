import logging
import sys
from datetime import datetime

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stderr),
    ]
)

def get_logger(name: str):
    """Get a logger instance"""
    return logging.getLogger(name)

logger = get_logger("unified_mcp")
