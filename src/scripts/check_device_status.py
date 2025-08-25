import time
import subprocess
from bson import ObjectId
import re
from pymongo import MongoClient
import signal
import sys
import socketio
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# MongoDB config
MONGO_URI = "mongodb://localhost:27017/mydb?replicaSet=rs0"
DB_NAME = "mydb"
COLLECTION_NAME = "devices"

# Socket.IO client setup
sio = socketio.Client(
    logger=True,
    engineio_logger=True,
    reconnection=True,
    reconnection_attempts=5,
    reconnection_delay=5,
    reconnection_delay_max=10,
    randomization_factor=0.5
)

@sio.event
def connect():
    logger.info('Connected to Socket.IO server')

@sio.event
def disconnect():
    logger.info('Disconnected from Socket.IO server')

def get_mongo_client():
    try:
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        client.admin.command('ping')
        logger.info("Connected to MongoDB")
        return client
    except Exception as e:
        logger.error(f"Could not connect to MongoDB: {e}")
        return None

def is_pingable(ip):
    try:
        result = subprocess.run(
            ["ping", "-n", "1", ip],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            universal_newlines=True,
            encoding="utf-8",
            errors="ignore"
        )
        output = result.stdout.lower()
        match = re.search(r"r\S*ponse de\s+(\d{1,3}(?:\.\d{1,3}){3})", output)
        if match and match.group(1) == ip:
            if not any(keyword in output for keyword in [
                "impossible de joindre", "destination host unreachable",
                "délai d'attente", "request timed out", "100% loss", "perte 100%"
            ]):
                return True
        return False
    except Exception as e:
        logger.error(f"Error pinging {ip}: {e}")
        return False

def is_device_connected(ip, port, timeout=0.5):
    try:
        result = subprocess.run(
            ["adb", "devices"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=timeout
        )
        output = result.stdout.decode() + result.stderr.decode()
        return f"{ip}:{port}" in output
    except subprocess.TimeoutExpired:
        logger.error(f"Timeout checking connection for {ip}:{port}")
        return False
    except Exception as e:
        logger.error(f"Connection check error for {ip}:{port}: {str(e)}")
        return False

def is_device_paired(ip, port):
    address = f"{ip}:{port}"
    try:
        result = subprocess.run(
            ["adb", "connect", address],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=5
        )
        output = result.stdout.decode()
        if "connected" in output or "already connected" in output:
            subprocess.run(["adb", "disconnect", address], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return True
    except subprocess.TimeoutExpired:
        logger.warning(f"Pairing timeout for {address}")
    except Exception as e:
        logger.error(f"Pairing check error for {address}: {e}")
    return False

def check_device_state(ip, port, timeout=2, check_connection_only=False):
    logger.info(f'Checking state for {ip}:{port}')
    if not is_pingable(ip):
        return "unreachable"

    if check_connection_only:
        return "connected" if is_device_connected(ip, port, timeout) else "disconnected"

    if is_device_connected(ip, port, timeout):
        return "connected"

    return "paired" if is_device_paired(ip, port) else "reachable"

def send_update(device_id, name, status):
    try:
        update_data = {
            'deviceId': str(device_id),
            'name': name,
            'status': status,
            'timestamp': datetime.now().isoformat()
        }
        sio.emit('status_update', update_data)
        logger.info(f'Sent update for {name}: {status}')
    except Exception as e:
        logger.error(f'Error sending update: {str(e)}')

def update_device_status(device):
    try:
        ip = device.get("ipaddress")
        port = device.get("connexionport")
        name = device.get("name")
        current_status = device.get("status")

        if not ip or not port:
            logger.warning(f'Missing IP or port for device {name}')
            return

        new_status = check_device_state(ip, port)
        if new_status != current_status:
            send_update(device["_id"], name, new_status)
            client = get_mongo_client()
            if client:
                try:
                    db = client[DB_NAME]
                    result = db[COLLECTION_NAME].update_one(
                        {"_id": device["_id"]},
                        {"$set": {"status": new_status}}
                    )
                    logger.info(f'MongoDB updated {result.modified_count} record(s) for {name}')
                finally:
                    client.close()
    except Exception as e:
        logger.error(f'Error updating {device.get("name")}: {str(e)}')

def check_all_devices():
    client = get_mongo_client()
    if not client:
        return
    try:
        db = client[DB_NAME]
        devices = list(db[COLLECTION_NAME].find({}))
        for device in devices:
            update_device_status(device)
    except Exception as e:
        logger.error(f'Error checking all devices: {str(e)}')
    finally:
        client.close()

def get_check_interval():
    client = get_mongo_client()
    if not client:
        return 30
    try:
        settings = client[DB_NAME]["settings"].find_one({"_id": "system_settings"})
        return settings.get("networkCheckInterval", 30)
    finally:
        client.close()

def handle_shutdown(signal, frame):
    logger.info("Shutting down...")
    sys.exit(0)

signal.signal(signal.SIGINT, handle_shutdown)
signal.signal(signal.SIGTERM, handle_shutdown)

def connect_with_retry(max_retries=5, retry_delay=5):
    for attempt in range(max_retries):
        try:
            logger.info(f'Connecting to Socket.IO server (attempt {attempt + 1})')
            sio.connect('http://localhost:3000', wait_timeout=10, transports=['websocket', 'polling'])
            return True
        except Exception as e:
            logger.error(f'Connection failed: {str(e)}')
            if attempt < max_retries - 1:
                time.sleep(retry_delay)
    return False

def main():
    if not connect_with_retry():
        return
    while True:
        check_all_devices()
        time.sleep(5)

if __name__ == "__main__":
    main()
