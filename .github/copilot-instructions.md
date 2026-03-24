<!-- VS Code Copilot customization for Habit Tracker project -->

## Habit Tracker Application

A full-stack habit tracking web application built with Python FastAPI backend and vanilla JavaScript frontend.

### Tech Stack
- **Backend**: FastAPI (Python)
- **Frontend**: HTML5, CSS3, JavaScript (vanilla)
- **Database**: SQLite
- **Features**: Daily habit tracking, streak counter, progress visualization, reminders, categories/tags

### Development Guidelines
- Backend code: `/backend` directory
- Frontend code: `/frontend` directory
- Database: SQLite at `backend/habit_tracker.db`
- API documentation available at `http://localhost:8000/docs` (Swagger UI)

### Running the Application
1. Install dependencies: `pip install -r backend/requirements.txt`
2. Start backend: `python backend/main.py` (runs on port 8000)
3. Open frontend: Visit `http://localhost:8000/static/index.html` or `http://localhost:8000`

### Project Structure
```
HabitTracker/
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── requirements.txt      # Python dependencies
│   ├── database.py          # Database configuration
│   ├── models.py            # SQLAlchemy models
│   ├── schemas.py           # Pydantic schemas
│   ├── routes.py            # API endpoints
│   └── habit_tracker.db     # SQLite database (created at runtime)
├── frontend/
│   ├── index.html           # Main HTML page
│   ├── styles.css           # Styling
│   ├── script.js            # Frontend logic
│   └── chart.min.js         # Chart.js library
├── README.md                # Project documentation
└── .github/copilot-instructions.md
```
