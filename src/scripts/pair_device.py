import subprocess
import sys

def run_adb_command(command):
    try:
        result = subprocess.run(command, capture_output=True, text=True, check=True, timeout=30)
        return result.stdout.strip()
    except subprocess.TimeoutExpired:
        return "Erreur: Temps d'attente dépassé pour la commande."
    except subprocess.CalledProcessError as e:
        return e.stderr.strip() if e.stderr else str(e)

def is_device_connected(device_ip):
    output = run_adb_command(["adb", "devices"])
    
    for line in output.split("\n")[1:]:
        if device_ip in line:
            if "device" in line:
                return "connected"
            elif "unauthorized" in line:
                return "unauthorized"
    
    return None

def pair_device(device_ip, port, pairing_code):
    if not device_ip or not port or not pairing_code:
        print("❌ Erreur: IP, port ou code de pairing invalide.")
        sys.exit(1)

    status = is_device_connected(device_ip)

    if status == "connected":
        print(f"✅ L'appareil {device_ip} est déjà connecté.")
        sys.exit(0)
    elif status == "unauthorized":
        print(f"⚠️ L'appareil {device_ip} nécessite une autorisation. Vérifiez l'écran de l'appareil.")

    pairing_command = ["adb", "pair", f"{device_ip}:{port}", pairing_code]
    pairing_output = run_adb_command(pairing_command)

    print(pairing_output)
    if "Successfully paired" in pairing_output:
        sys.exit(0)
    else:
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) != 4:
        print("Usage: python pair_device.py <device_ip> <port> <pairing_code>")
        sys.exit(1)
    
    device_ip = sys.argv[1]
    port = sys.argv[2]
    pairing_code = sys.argv[3]

    pair_device(device_ip, port, pairing_code)
