import subprocess
import sys

def uninstall_app(package_name: str) -> bool:
    try:
        result = subprocess.run(
            ["adb", "uninstall", package_name],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            check=False  # We handle error manually
        )

        if "Success" in result.stdout:
            print(f"Successfully uninstalled: {package_name}")
            return True
        else:
            print(f"Failed to uninstall {package_name}. ADB output:")
            print(result.stdout.strip())
            print(result.stderr.strip())
            return False

    except Exception as e:
        print(f"Exception occurred while uninstalling: {str(e)}")
        return False

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python uninstall_app.py <package_name>")
        sys.exit(1)

    package_name = sys.argv[1]
    success = uninstall_app(package_name)
    sys.exit(0 if success else 1)
