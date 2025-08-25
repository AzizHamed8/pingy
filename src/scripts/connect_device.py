import subprocess
import sys

def run_command(command):
    try:
        result = subprocess.run(command, capture_output=True, text=True, check=True, timeout=30)
        return result.stdout.strip()
    except subprocess.TimeoutExpired:
        return "Error: Command timed out"
    except subprocess.CalledProcessError as e:
        return e.stderr.strip() if e.stderr else str(e)

def connect_device(ip_address, port):
    if not ip_address or not port:
        print("❌ Error: Invalid IP address or port.")
        sys.exit(1)

    # Connect to the device over Wi-Fi
    connect_command = ["adb", "connect", f"{ip_address}:{port}"]
    print("Connecting to the device...")
    connection_result = run_command(connect_command)
    
    if connection_result is None:
        print("Failed to execute connection command")
        sys.exit(1)
    
    # Check the result of the connection command
    if "already connected" in connection_result.lower():
        print("Device is already connected.")
        sys.exit(0)
    elif "connected" in connection_result.lower():
        print("Device successfully connected.")
        sys.exit(0)
    else:
        print("Failed to connect to the device.")
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python connect_device.py <ip_address> <port>")
        sys.exit(1)
    
    ip_address = sys.argv[1]
    port = sys.argv[2]
    connect_device(ip_address, port)
