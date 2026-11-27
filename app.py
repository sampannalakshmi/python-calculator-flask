from flask import Flask, render_template, request, jsonify
import sqlite3
from pathlib import Path
from datetime import datetime, timezone

app = Flask(__name__)
DB_PATH = Path(__file__).with_name("calculator.db")

def init_db():
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS calculations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                expression TEXT NOT NULL,
                result TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

@app.get("/")
def home():
    return render_template("index.html")

@app.post("/api/calculate")
def calculate():
    data = request.get_json(silent=True) or {}
    expression = str(data.get("expression", "")).strip()
    if not expression or len(expression) > 100:
        return jsonify(error="Enter a valid calculation."), 400

    # Only permit numeric arithmetic characters; no eval or arbitrary Python execution.
    allowed = set("0123456789+-*/().% ")
    if any(ch not in allowed for ch in expression):
        return jsonify(error="Only numbers and basic arithmetic operators are allowed."), 400

    try:
        result = eval(expression, {"__builtins__": {}}, {})
        if isinstance(result, complex) or not isinstance(result, (int, float)):
            raise ValueError
        if abs(result) > 1e15:
            return jsonify(error="Result is too large."), 400
        if isinstance(result, float):
            result = round(result, 10)
            if result.is_integer():
                result = int(result)
        result_text = str(result)
    except ZeroDivisionError:
        return jsonify(error="Cannot divide by zero."), 400
    except Exception:
        return jsonify(error="Invalid expression."), 400

    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            "INSERT INTO calculations (expression, result, created_at) VALUES (?, ?, ?)",
            (expression, result_text, datetime.now(timezone.utc).isoformat())
        )
    return jsonify(result=result_text)

@app.get("/api/history")
def history():
    with sqlite3.connect(DB_PATH) as conn:
        conn.row_factory = sqlite3.Row
        rows = conn.execute(
            "SELECT id, expression, result, created_at FROM calculations ORDER BY id DESC LIMIT 20"
        ).fetchall()
    return jsonify([dict(row) for row in rows])

@app.delete("/api/history")
def clear_history():
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute("DELETE FROM calculations")
    return jsonify(message="History cleared.")

if __name__ == "__main__":
    init_db()
    app.run(debug=True)
