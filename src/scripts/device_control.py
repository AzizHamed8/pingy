import subprocess
import sys

def adb_command(ip, port, command):
    try:
        full_address = f"{ip}:{port}"
        subprocess.run(["adb", "connect", full_address], check=True)
        
        if command == "reboot":
            subprocess.run(["adb", "-s", full_address, "reboot"], check=True)
        elif command == "shutdown":
            subprocess.run(["adb", "-s", full_address, "reboot", "-p"], check=True)
        else:
            print("Invalid command")
            return

        print(f"{command.capitalize()} command sent to {full_address}")
    except subprocess.CalledProcessError as e:
        print(f"ADB command failed: {e}")

if __name__ == "__main__":
    if len(sys.argv) != 4:
        print("Usage: python device_control.py <ip> <port> <command>")
        print("Command must be 'reboot' or 'shutdown'")
    else:
        ip = sys.argv[1]
        port = sys.argv[2]
        command = sys.argv[3]
        adb_command(ip, port, command)
