#!/usr/bin/env python
import subprocess
import sys
import re
import json
import time

def run_adb(cmd: str, device_id: str = None):
    full_cmd = ["adb"]
    if device_id:
        full_cmd.extend(["-s", device_id])
    full_cmd.extend(["shell", cmd])
    try:
        result = subprocess.run(full_cmd, capture_output=True, text=True, check=True, timeout=10)
        return result.stdout.strip()
    except subprocess.TimeoutExpired:
        print(json.dumps({"error": f"ADB command timed out: {' '.join(full_cmd)}"}), file=sys.stderr)
        sys.exit(1)
    except subprocess.CalledProcessError as e:
        print(json.dumps({"error": f"ADB command failed: {' '.join(full_cmd)}", "details": e.stderr}), file=sys.stderr)
        sys.exit(1)

def check_device_connection(device_id: str):
    try:
        result = subprocess.run(["adb", "devices"], capture_output=True, text=True, check=True, timeout=5)
        if device_id not in result.stdout:
            print(json.dumps({"error": f"Device {device_id} not found in ADB devices list", "details": result.stdout}), file=sys.stderr)
            sys.exit(1)
        return True
    except subprocess.TimeoutExpired:
        print(json.dumps({"error": "ADB device check timed out"}), file=sys.stderr)
        sys.exit(1)
    except subprocess.CalledProcessError as e:
        print(json.dumps({"error": "Failed to check device connection", "details": e.stderr}), file=sys.stderr)
        sys.exit(1)

def get_device_name(device_id: str):
    out = run_adb("getprop ro.product.model", device_id)
    return out if out else "Unknown"

def get_cpu_info(device_id: str):
    try:
        # Get CPU usage using top command
        cpu_usage_cmd = "top -n 1 | grep -E '^CPU:' | head -1"
        cpu_output = run_adb(cpu_usage_cmd, device_id)
        
        if cpu_output:
            # Try to extract CPU usage from top output
            cpu_match = re.search(r'CPU:\s*(\d+)%', cpu_output)
            if cpu_match:
                usage = float(cpu_match.group(1))
                return f"Usage: {usage:.1f}%"
        
        # Alternative method: use cat /proc/stat
        stat_output = run_adb("cat /proc/stat", device_id)
        if stat_output:
            lines = stat_output.strip().split('\n')
            for line in lines:
                if line.startswith('cpu '):
                    parts = line.split()
                    if len(parts) >= 5:
                        # Calculate CPU usage from /proc/stat
                        user = int(parts[1])
                        nice = int(parts[2])
                        system = int(parts[3])
                        idle = int(parts[4])
                        total = user + nice + system + idle
                        if total > 0:
                            usage = ((total - idle) / total) * 100
                            return f"Usage: {usage:.1f}%"
        
        # Fallback: try dumpsys cpuinfo
        cpuinfo_output = run_adb("dumpsys cpuinfo", device_id)
        if cpuinfo_output:
            # Look for CPU usage in dumpsys output
            cpu_match = re.search(r'(\d+(?:\.\d+)?)%', cpuinfo_output)
            if cpu_match:
                usage = float(cpu_match.group(1))
                return f"Usage: {usage:.1f}%"
        
        # If all methods fail, return a default value
        return "Usage: 0.0%"
        
    except Exception as e:
        print(f"CPU usage calculation failed: {str(e)}", file=sys.stderr)
        return "Usage: 0.0%"

def get_ram_info(device_id: str):
    # Get total RAM for display
    out = run_adb("cat /proc/meminfo", device_id)
    total_mem = re.search(r'MemTotal:\s*(\d+)\s*kB', out)
    return f"{int(total_mem.group(1)) // 1024} MB" if total_mem else "Unknown"

def get_ram_usage(device_id: str):
    try:
        # Get RAM usage using free command
        free_output = run_adb("free", device_id)
        if free_output:
            lines = free_output.strip().split('\n')
            if len(lines) >= 2:
                parts = lines[1].split()
                if len(parts) >= 3:
                    total = int(parts[1])
                    used = int(parts[2])
                    if total > 0:
                        usage_percent = (used / total) * 100
                        return f"Usage: {usage_percent:.1f}%"
        
        # Fallback method using /proc/meminfo
        out = run_adb("cat /proc/meminfo", device_id)
        total_mem = re.search(r'MemTotal:\s*(\d+)\s*kB', out)
        free_mem = re.search(r'MemAvailable:\s*(\d+)\s*kB', out)
        
        if total_mem and free_mem:
            total = int(total_mem.group(1))
            available = int(free_mem.group(1))
            used = total - available
            if total > 0:
                usage_percent = (used / total) * 100
                return f"Usage: {usage_percent:.1f}%"
        
        return "Usage: 0.0%"
    except Exception as e:
        print(f"RAM usage calculation failed: {str(e)}", file=sys.stderr)
        return "Usage: 0.0%"

def get_battery_info(device_id: str):
    out = run_adb("dumpsys battery", device_id)
    if not out:
        return {"level": "Unknown", "status": "Unknown"}
    level = re.search(r'level:\s*(\d+)', out)
    status = re.search(r'status:\s*(\d+)', out)
    status_map = {
        "1": "Unknown",
        "2": "Charging",
        "3": "Discharging",
        "4": "Not charging",
        "5": "Full"
    }
    level_value = level.group(1) if level else "Unknown"
    status_value = status_map.get(status.group(1), "Unknown") if status else "Unknown"
    return {"level": level_value, "status": status_value}

def get_last_update(device_id: str):
    return time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime())

def get_temperature_info(device_id: str):
    try:
        # Method 1: dumpsys battery (most reliable)
        battery_output = run_adb("dumpsys battery", device_id)
        if battery_output:
            temp_match = re.search(r'temperature:\s*(\d+)', battery_output)
            if temp_match:
                temp_celsius = int(temp_match.group(1)) / 10.0  # Convert from tenths of degree
                return f"Temperature: {temp_celsius:.1f}°C"
        
        # Method 2: thermal_zone
        thermal_output = run_adb("cat /sys/class/thermal/thermal_zone*/temp", device_id)
        if thermal_output:
            temps = []
            for line in thermal_output.strip().split('\n'):
                if line.strip().isdigit():
                    temp_celsius = float(line.strip()) / 1000.0  # Convert from millidegrees
                    temps.append(temp_celsius)
            if temps:
                avg_temp = sum(temps) / len(temps)
                return f"Temperature: {avg_temp:.1f}°C"
        
        # Method 3: thermal sensors
        sensors_output = run_adb("cat /sys/class/hwmon/*/temp*_input", device_id)
        if sensors_output:
            temps = []
            for line in sensors_output.strip().split('\n'):
                if line.strip().isdigit():
                    temp_celsius = float(line.strip()) / 1000.0
                    temps.append(temp_celsius)
            if temps:
                avg_temp = sum(temps) / len(temps)
                return f"Temperature: {avg_temp:.1f}°C"
        
        return "Temperature: 0.0°C"
    except Exception as e:
        print(f"Temperature reading failed: {str(e)}", file=sys.stderr)
        return "Temperature: 0.0°C"

def main():
    if len(sys.argv) != 2:
        print(json.dumps({"error": "Usage: device_info.py <device_id>"}))
        sys.exit(1)

    device_id = sys.argv[1]
    
    if not check_device_connection(device_id):
        sys.exit(1)

    try:
        device_info = {
            "deviceName": get_device_name(device_id),
            "cpu": get_cpu_info(device_id),
            "ram": get_ram_info(device_id),
            "ramUsage": get_ram_usage(device_id),
            "temperature": get_temperature_info(device_id),
            "battery": get_battery_info(device_id),
            "lastUpdate": get_last_update(device_id),
            "timestamp": time.time()  # Ensure timestamp is always set
        }
        print(json.dumps({"results": device_info}))
    except Exception as e:
        print(json.dumps({"error": f"Failed to retrieve device info: {str(e)}", "timestamp": time.time()}), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()