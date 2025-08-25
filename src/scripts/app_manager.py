#!/usr/bin/env python
import subprocess
import sys
import re
import json

def run_adb(cmd: str):
    full_cmd = ["adb", "shell"] + cmd.split()
    try:
        result = subprocess.run(full_cmd, capture_output=True, text=True, check=True)
        return result.stdout.strip()
    except subprocess.CalledProcessError as e:
        print(json.dumps({"error": f"adb command failed: {' '.join(full_cmd)}", "details": e.stderr}), file=sys.stderr)
        sys.exit(1)

def list_installed_packages():
    out = run_adb("pm list packages --user 0")
    packages = [line.split(":")[1] for line in out.splitlines() if line.startswith("package:")]
    return packages

def filter_packages_by_name(name: str, packages: list):
    name_lower = name.lower()
    return [pkg for pkg in packages if name_lower in pkg.lower()]

def get_apk_path(package: str) -> str:
    out = run_adb(f"pm path {package} --user 0")
    match = re.search(r"package:(/.+\.apk)", out)
    return match.group(1) if match else ""

def get_version_info(package: str) -> dict:
    out = run_adb(f"dumpsys package {package} --user 0")
    info = {}
    m_code = re.search(r'versionCode=(\d+)', out)
    if m_code:
        info["versionCode"] = m_code.group(1)
    m_name = re.search(r'versionName=([^\s]+)', out)
    if m_name:
        info["versionName"] = m_name.group(1)
    return info

def main():
    if len(sys.argv) != 2:
        print(json.dumps({"error": "Usage: app_manager.py <partial_app_name>"}))
        sys.exit(1)

    search_name = sys.argv[1]
    all_packages = list_installed_packages()
    matched_packages = filter_packages_by_name(search_name, all_packages)

    if not matched_packages:
        print(json.dumps({"results": []}))
        sys.exit(0)

    results = []
    for pkg in matched_packages:
        result = {
            "package": pkg,
            "apkPath": get_apk_path(pkg),
        }
        ver_info = get_version_info(pkg)
        result["versionCode"] = ver_info.get("versionCode", "")
        result["versionName"] = ver_info.get("versionName", "")
        results.append(result)

    print(json.dumps({"results": results}))

if __name__ == "__main__":
    main()
