import sys
import subprocess
import os
import json

def install_apk(apk_path):
    if not os.path.exists(apk_path):
        print(f"APK file not found at: {apk_path}")
        return {"success": False, "error": "APK file not found."}

    try:
        result = subprocess.run(
            ["adb", "install", "-r", apk_path],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )

        output = result.stdout + result.stderr

        if "INSTALL_FAILED_VERSION_DOWNGRADE" in output:
            return {
                "success": False,
                "error": "INSTALL_FAILED_VERSION_DOWNGRADE: Trying to install an older version than the current one."
            }

        if "INSTALL_FAILED_INSUFFICIENT_STORAGE" in output:
            return {
                "success": False,
                "error": "INSTALL_FAILED_INSUFFICIENT_STORAGE: Not enough space on the device."
            }

        if result.returncode == 0 and "Success" in output:
            return {"success": True, "message": "App installed successfully."}
        else:
            return {
                "success": False,
                "error": output.strip() or "Unknown ADB error."
            }

    except Exception as e:
        return {"success": False, "error": str(e)}

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python install_apk.py <path_to_apk>")
        sys.exit(1)

    apk_path = sys.argv[1]
    result = install_apk(apk_path)
    print(json.dumps(result))
