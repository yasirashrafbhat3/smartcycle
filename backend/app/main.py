from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import sqlite3, datetime, random

app = FastAPI(title="ASIP Smart Energy Fitness Production API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

DB_PATH = "asip_production.db"

def get_db():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    c = conn.cursor()
    c.executescript("""
    CREATE TABLE IF NOT EXISTS machines (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        zone TEXT NOT NULL,
        status TEXT DEFAULT 'Available',
        total_kwh REAL DEFAULT 0.0,
        current_rider TEXT
    );
    CREATE TABLE IF NOT EXISTS members (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        ep_balance INTEGER DEFAULT 0,
        streak_days INTEGER DEFAULT 1,
        weekly_goal_wh INTEGER DEFAULT 1200,
        weekly_progress_wh INTEGER DEFAULT 0,
        today_wh INTEGER DEFAULT 0,
        today_km REAL DEFAULT 0.0,
        today_calories INTEGER DEFAULT 0,
        total_kwh REAL DEFAULT 0.0,
        workouts_count INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS rewards (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        ep_cost INTEGER NOT NULL,
        stock INTEGER NOT NULL,
        code_prefix TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS redemptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        reward_id TEXT NOT NULL,
        reward_title TEXT NOT NULL,
        member_id TEXT NOT NULL,
        member_name TEXT NOT NULL,
        ep_cost INTEGER NOT NULL,
        status TEXT DEFAULT 'Pending',
        created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS telemetry_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        machine_id TEXT NOT NULL,
        sequence_number INTEGER NOT NULL,
        voltage_v REAL NOT NULL,
        current_a REAL NOT NULL,
        power_w REAL NOT NULL,
        rpm INTEGER,
        recorded_at TEXT NOT NULL,
        UNIQUE(machine_id, sequence_number)
    );
    """)
    if c.execute("SELECT COUNT(*) FROM machines").fetchone()[0] == 0:
        c.executemany("INSERT INTO machines VALUES (?,?,?,?,?,?)", [
            ("ASIP-001", "Smart Cycle #1 (Arduino Hardware)", "Cardio Zone A", "Available", 0.0, None),
            ("ASIP-002", "Smart Cycle #2", "Cardio Zone A", "Available", 0.0, None),
            ("ASIP-003", "Smart Cycle #3", "Cardio Zone A", "Available", 0.0, None),
            ("ASIP-004", "Smart Cycle #4", "Cardio Zone A", "Available", 0.0, None),
            ("ASIP-005", "Smart Cycle #5", "Cardio Zone A", "Available", 0.0, None),
            ("ASIP-006", "Smart Cycle #6", "Cardio Zone A", "Available", 0.0, None),
            ("ASIP-007", "Smart Cycle #7", "Cardio Zone A", "Available", 0.0, None),
            ("ASIP-008", "Smart Cycle #8", "Cardio Zone A", "Available", 0.0, None),
            ("ASIP-009", "Smart Cycle #9", "Cardio Zone A", "Available", 0.0, None),
            ("ASIP-010", "Smart Cycle #10", "Cardio Zone A", "Available", 0.0, None),
        ])
    if c.execute("SELECT COUNT(*) FROM members").fetchone()[0] == 0:
        c.executemany("INSERT INTO members VALUES (?,?,?,?,?,?,?,?,?,?,?)", [
            ("MEM-101", "Yasir Bhat", 100, 1, 1200, 0, 0, 0.0, 0, 0.0, 0),
        ])
    if c.execute("SELECT COUNT(*) FROM rewards").fetchone()[0] == 0:
        c.executemany("INSERT INTO rewards VALUES (?,?,?,?,?,?,?)", [
            ("REW-1", "Gym Gloves", "Padded grip gloves with ASIP green stitching.", "Gear", 450, 15, "GLV"),
            ("REW-2", "Protein Shaker", "700ml insulated shaker bottle.", "Nutrition", 300, 20, "SHK"),
            ("REW-3", "20% Renewal Discount", "20% off next month membership fee.", "Membership", 900, 50, "MEM"),
        ])
    conn.commit()
    conn.close()

init_db()

LIVE_TELEMETRY = {}  # machine_id -> latest packet

class TelemetryIn(BaseModel):
    machine_id: str
    sequence_number: int
    voltage_v: float
    current_a: float
    power_w: float
    rpm: Optional[int] = None

class StartSessionIn(BaseModel):
    machine_id: str
    member_id: str = "MEM-101"

class EndSessionIn(BaseModel):
    machine_id: str
    member_id: str = "MEM-101"
    energy_wh: float
    distance_km: float
    calories: int

class MachineCreateIn(BaseModel):
    id: str
    name: str
    zone: str = "Cardio Zone"

class RedeemIn(BaseModel):
    reward_id: str
    member_id: str = "MEM-101"

class VerifyCodeIn(BaseModel):
    code: str

@app.get("/api/bootstrap")
def bootstrap():
    conn = get_db()
    machines = [dict(r) for r in conn.execute("SELECT * FROM machines").fetchall()]
    for m in machines:
        m["live_telemetry"] = LIVE_TELEMETRY.get(m["id"])
    members = [dict(r) for r in conn.execute("SELECT * FROM members").fetchall()]
    rewards = [dict(r) for r in conn.execute("SELECT * FROM rewards").fetchall()]
    redemptions = [dict(r) for r in conn.execute("SELECT * FROM redemptions ORDER BY id DESC").fetchall()]
    conn.close()
    return {"machines": machines, "members": members, "rewards": rewards, "redemptions": redemptions}

@app.post("/api/telemetry")
def ingest_telemetry(payload: TelemetryIn):
    if payload.power_w < 0 or payload.power_w > 1500:
        raise HTTPException(status_code=400, detail="Invalid wattage")
    now = datetime.datetime.utcnow().isoformat() + "Z"
    conn = get_db()
    try:
        conn.execute(
            "INSERT INTO telemetry_log (machine_id, sequence_number, voltage_v, current_a, power_w, rpm, recorded_at) VALUES (?,?,?,?,?,?,?)",
            (payload.machine_id.upper(), payload.sequence_number, payload.voltage_v, payload.current_a, payload.power_w, payload.rpm, now)
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        return {"status": "duplicate_ignored"}
    conn.close()
    packet = payload.model_dump()
    packet["machine_id"] = payload.machine_id.upper()
    packet["timestamp"] = now
    LIVE_TELEMETRY[packet["machine_id"]] = packet
    return {"status": "accepted"}

@app.post("/api/sessions/start")
def start_session(body: StartSessionIn):
    mid = body.machine_id.upper()
    conn = get_db()
    m = conn.execute("SELECT * FROM machines WHERE id = ?", (mid,)).fetchone()
    mem = conn.execute("SELECT * FROM members WHERE id = ?", (body.member_id,)).fetchone()
    if not m:
        conn.close()
        raise HTTPException(status_code=404, detail=f"Machine {mid} not found")
    if m["status"] != "Available":
        conn.close()
        raise HTTPException(status_code=409, detail=f"Machine {mid} is {m['status']}")
    rider = mem["name"] if mem else "Member"
    conn.execute("UPDATE machines SET status = 'Available', current_rider = ? WHERE id = ?", (rider, mid))
    conn.commit()
    conn.close()
    return {"ok": True, "machine_id": mid, "machine_name": m["name"]}

@app.post("/api/sessions/end")
def end_session(body: EndSessionIn):
    mid = body.machine_id.upper()
    wh = max(0.0, round(body.energy_wh, 3))
    ep_earned = int(round(wh * 10))  # 1 Wh = 10 Energy Points
    conn = get_db()
    conn.execute(
        "UPDATE machines SET status = 'Available', current_rider = NULL, total_kwh = ROUND(total_kwh + ?, 4) WHERE id = ?",
        (wh / 1000.0, mid)
    )
    conn.execute("""
        UPDATE members SET
            ep_balance = ep_balance + ?,
            weekly_progress_wh = weekly_progress_wh + ?,
            today_wh = today_wh + ?,
            today_km = ROUND(today_km + ?, 2),
            today_calories = today_calories + ?,
            total_kwh = ROUND(total_kwh + ?, 4),
            workouts_count = workouts_count + 1
        WHERE id = ?
    """, (ep_earned, int(round(wh)), int(round(wh)), body.distance_km, body.calories, wh / 1000.0, body.member_id))
    conn.commit()
    conn.close()
    LIVE_TELEMETRY.pop(mid, None)
    return {"ok": True, "ep_earned": ep_earned}

@app.post("/api/machines")
def create_machine(body: MachineCreateIn):
    mid = body.id.strip().upper()
    conn = get_db()
    try:
        conn.execute("INSERT INTO machines (id, name, zone, status, total_kwh) VALUES (?,?,?,'Available',0.0)", (mid, body.name, body.zone))
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        raise HTTPException(status_code=409, detail="Machine ID already exists")
    conn.close()
    return {"ok": True}

@app.post("/api/rewards/redeem")
def redeem_reward(body: RedeemIn):
    conn = get_db()
    rew = conn.execute("SELECT * FROM rewards WHERE id = ?", (body.reward_id,)).fetchone()
    mem = conn.execute("SELECT * FROM members WHERE id = ?", (body.member_id,)).fetchone()
    if not rew or rew["stock"] <= 0:
        conn.close()
        raise HTTPException(status_code=400, detail="Reward out of stock")
    if not mem or mem["ep_balance"] < rew["ep_cost"]:
        conn.close()
        raise HTTPException(status_code=400, detail="Insufficient Energy Points")
    code = f"ASIP-{rew['code_prefix']}-{random.randint(1000, 9999)}"
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    conn.execute("UPDATE members SET ep_balance = ep_balance - ? WHERE id = ?", (rew["ep_cost"], body.member_id))
    conn.execute("UPDATE rewards SET stock = stock - 1 WHERE id = ?", (body.reward_id,))
    conn.execute(
        "INSERT INTO redemptions (code, reward_id, reward_title, member_id, member_name, ep_cost, status, created_at) VALUES (?,?,?,?,?,?,'Pending',?)",
        (code, rew["id"], rew["title"], mem["id"], mem["name"], rew["ep_cost"], now)
    )
    conn.commit()
    conn.close()
    return {"ok": True, "code": code}

@app.post("/api/rewards/verify")
def verify_code(body: VerifyCodeIn):
    code = body.code.strip().upper()
    conn = get_db()
    red = conn.execute("SELECT * FROM redemptions WHERE code = ?", (code,)).fetchone()
    if not red:
        conn.close()
        raise HTTPException(status_code=404, detail=f"Code {code} not found")
    if red["status"] == "Approved":
        conn.close()
        raise HTTPException(status_code=400, detail="Code already approved")
    conn.execute("UPDATE redemptions SET status = 'Approved' WHERE code = ?", (code,))
    conn.commit()
    conn.close()
    return {"ok": True, "message": f"Approved {red['reward_title']} for {red['member_name']}"}
