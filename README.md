# Nova Calculator — Python Development Task

A responsive calculator built with Python, Flask, SQLite, HTML, CSS and JavaScript.

## Features
- Addition, subtraction, multiplication, division, parentheses and modulo
- Responsive calculator interface
- Keyboard support (Enter to calculate, Backspace to edit, Escape to clear)
- Calculation history stored in SQLite
- Recall a previous expression by selecting it
- Clear calculation history

## Run locally
1. Install Python 3.10 or newer.
2. Open a terminal in this project folder.
3. Create and activate a virtual environment (recommended):
   - Windows: `py -m venv .venv` then `.venv\Scripts\activate`
   - macOS/Linux: `python3 -m venv .venv` then `source .venv/bin/activate`
4. Install dependencies: `pip install -r requirements.txt`
5. Start the app: `python app.py`
6. Open `http://127.0.0.1:5000` in your browser.

The SQLite database file (`calculator.db`) is created automatically when the app starts.

## Project structure
```
python_calculator_app/
├── app.py
├── requirements.txt
├── README.md
├── calculator.db       # created automatically at runtime
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── script.js
```

## Implementation notes
- Flask exposes JSON endpoints for calculation and history.
- SQLite persists each successful calculation.
- SQL writes use parameterized queries.
- The backend only accepts a restricted arithmetic character set and disables Python built-ins during expression evaluation. For a production calculator, replace expression evaluation with a dedicated arithmetic parser.
