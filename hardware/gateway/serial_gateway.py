import time, json, glob, re, threading
import serial, httpx

API_URL = "http://localhost:8000/api/telemetry"
ACTIVE_PORTS = set()
SEQ = 0

def parse_line(line):
    # Supports JSON or "Voltage: 0.02 V | Current: 0.00 mA"
    if line.startswith("{") and line.endswith("}"):
        return json.loads(line)
    m = re.search(r"Voltage:\s*([0-9.]+)\s*V\s*\|\s*Current:\s*([0-9.]+)\s*mA", line, re.I)
    if m:
        v = float(m.group(1))
        ma = float(m.group(2))
        a = round(ma / 1000.0, 4)
        w = round(v * a, 2)
        return {"machine_id": "ASIP-001", "voltage_v": v, "current_a": a, "power_w": w}
    return None

def listen_port(port, label):
    global SEQ
    print(f"[{label}] Connected on {port}")
    try:
        ser = serial.Serial(port, 9600, timeout=1)
        time.sleep(2)
        while True:
            line = ser.readline().decode("utf-8", errors="ignore").strip()
            parsed = parse_line(line)
            if parsed:
                SEQ += 1
                parsed.setdefault("sequence_number", SEQ)
                parsed["source"] = label
                try:
                    r = httpx.post(API_URL, json=parsed, timeout=1.5)
                    print(f"[{label}] V:{parsed['voltage_v']}V | I:{parsed['current_a']}A | P:{parsed['power_w']}W -> {r.status_code}")
                except Exception:
                    pass
    except Exception as e:
        print(f"[{label}] Disconnected ({e})")
    finally:
        ACTIVE_PORTS.discard(port)

print("ASIP Gateway scanning for Arduino USB (/dev/cu.usbmodem*) and Bluetooth (/dev/cu.HC-05*)...")
while True:
    usb_ports = glob.glob("/dev/cu.usbmodem*") + glob.glob("/dev/cu.usbserial*")
    bt_ports = glob.glob("/dev/cu.HC-05*") + glob.glob("/dev/cu.hc05*")
    for p in usb_ports:
        if p not in ACTIVE_PORTS:
            ACTIVE_PORTS.add(p)
            threading.Thread(target=listen_port, args=(p, "USB-WIRE"), daemon=True).start()
    for p in bt_ports:
        if p not in ACTIVE_PORTS:
            ACTIVE_PORTS.add(p)
            threading.Thread(target=listen_port, args=(p, "BLUETOOTH"), daemon=True).start()
    time.sleep(2)
