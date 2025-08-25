#!/usr/bin/env python
import subprocess, json, base64
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any, Dict, List

ADB = "adb"

def run_adb(*args: str) -> str:
    """Run adb with no-device-selection (assumes exactly one device)."""
    cmd = [ADB, *args]
    res = subprocess.run(cmd, capture_output=True, text=True)
    return res.stdout.strip()

def parse_key_values(lines: List[str], sep=":") -> Dict[str,str]:
    out = {}
    for l in lines:
        if sep in l:
            k, v = l.split(sep, 1)
            out[k.strip()] = v.strip()
    return out

def get_basic() -> Dict[str, Any]:
    props = ["ro.serialno","ro.product.model","ro.build.version.release","ro.product.manufacturer"]
    return { p.split('.')[-1]: run_adb("shell","getprop",p) for p in props }

def get_uptime_load() -> Dict[str, Any]:
    up = run_adb("shell","cat","/proc/uptime").split()
    load = run_adb("shell","cat","/proc/loadavg").split()
    return {
        "uptime_seconds": float(up[0]),
        "load_1m": float(load[0]),
        "load_5m": float(load[1]),
        "load_15m": float(load[2]),
    }

def get_cpu_temp() -> Dict[str, Any]:
    # many Android boxes expose thermal zones
    raw = run_adb("shell","cat","/sys/class/thermal/thermal_zone0/temp")
    try:
        c = int(raw) / 1000.0
    except:
        c = None
    return {"cpu_temp_c": c}

def get_storage() -> Dict[str,str]:
    line = run_adb("shell","df","/data").splitlines()[1].split()
    return {"total":line[1],"used":line[2],"avail":line[3],"pct":line[4]}

def get_memory() -> Dict[str,Any]:
    lines = run_adb("shell","dumpsys","meminfo","-s").splitlines()
    # first line summary: e.g. "   Total RAM:     1,948MB (status ok)"
    return {"summary": lines[0].strip()}

def get_battery() -> Dict[str,Any]:
    bat = run_adb("shell","dumpsys","battery").splitlines()
    data = parse_key_values(bat)
    # optionally parse ints
    for key in ["level","temperature","voltage","cycle_count"]:
        if key in data:
            try: data[key] = int(data[key])
            except: pass
    return data

def get_mounts() -> List[Dict[str,str]]:
    lines = run_adb("shell","mount").splitlines()
    mounts = []
    for l in lines:
        parts = l.split()
        if len(parts)>=6:
            mounts.append({
                "device": parts[0], "on": parts[2],
                "type": parts[4], "opts": parts[5].strip("()")
            })
    return mounts

def get_top_procs(n=5) -> List[str]:
    out = run_adb("shell","top","-b","-n","1","|","head","-n",str(n+7))
    # fallback: cat /proc/[pid]/stat?
    return [l.strip() for l in out.splitlines() if "%" in l][:n]

def get_network_summary() -> Dict[str,str]:
    rx = run_adb("shell","cat","/sys/class/net/wlan0/statistics/rx_bytes")
    tx = run_adb("shell","cat","/sys/class/net/wlan0/statistics/tx_bytes")
    return {"rx_bytes": rx, "tx_bytes": tx}

def get_selinux() -> str:
    return run_adb("shell","getenforce")

def get_sensors() -> List[str]:
    lines = run_adb("shell","dumpsys","sensorservice").splitlines()
    return [l.strip() for l in lines if "Sensor:" in l]

def get_screen_info() -> Dict[str,str]:
    size = run_adb("shell","wm","size").split()[-1]
    dens = run_adb("shell","wm","density").split()[-1]
    return {"resolution": size, "density": dens}

def get_screenshot_b64() -> str:
    img = subprocess.run([ADB,"exec-out","screencap","-p"], capture_output=True).stdout
    return base64.b64encode(img).decode()

def collect_device() -> Dict[str, Any]:
    tasks = {
        "basic": get_basic,
        "uptime_load": get_uptime_load,
        "cpu_temp": get_cpu_temp,
        "storage": get_storage,
        "memory": get_memory,
        "battery": get_battery,
        "mounts": get_mounts,
        "top_procs": get_top_procs,
        "network": get_network_summary,
        "selinux_mode": get_selinux,
        "sensors": get_sensors,
        "screen": get_screen_info,
        "screenshot_b64": get_screenshot_b64,
    }
    results: Dict[str, Any] = {}
    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = { ex.submit(fn): name for name,fn in tasks.items() }
        for fut in as_completed(futs):
            name = futs[fut]
            try: results[name] = fut.result()
            except Exception as e: results[name] = {"error": str(e)}
    return results

if __name__ == "__main__":
    info = collect_device()
    print(json.dumps(info, indent=2))
