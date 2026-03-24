# Habit Tracker

A comprehensive full-stack web application for tracking daily habits, maintaining streaks, and visualizing progress.

## Features

✅ **Daily Habit Tracking** - Log your habits daily and track completion  
🔥 **Streak Counter** - Visualize your current and longest streaks  
📊 **Progress Visualization** - Interactive charts showing completion rates and progress  
⏰ **Reminders** - Set reminders for each habit  
🏷️ **Categories/Tags** - Organize habits by categories  
💾 **Persistent Storage** - SQLite database for reliable data persistence  
📱 **Responsive Design** - Works on desktop and mobile devices  

## Tech Stack

- **Backend**: FastAPI (Python 3.8+)
- **Frontend**: HTML5, CSS3, JavaScript (vanilla)
- **Database**: SQLite
- **Charts**: Chart.js

## Project Structure

```
HabitTracker/
├── backend/
│   ├── main.py              # FastAPI application entry point
│   ├── database.py          # Database configuration and session management
│   ├── models.py            # SQLAlchemy database models
│   ├── schemas.py           # Pydantic request/response schemas
│   ├── routes.py            # API endpoints
│   ├── requirements.txt      # Python dependencies
│   └── habit_tracker.db     # SQLite database (auto-created)
├── frontend/
│   ├── index.html           # Main HTML page
│   ├── styles.css           # Application styling
│   └── script.js            # Frontend logic and API integration
├── .github/
│   ├── copilot-instructions.md  # Copilot configuration
└── README.md                # This file
```

## Installation & Setup

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Run the FastAPI server:
   ```bash
   python main.py
   ```

   The server will start on `http://localhost:8000`

### Frontend Access

Once the backend is running, access the application:

- **Web Interface**: Open your browser and go to `http://localhost:8000`
- **API Documentation**: Visit `http://localhost:8000/docs` for interactive Swagger documentation

## API Endpoints

### Habits
- `GET /habits` - Get all active habits
- `GET /habits/{id}` - Get specific habit with statistics
- `POST /habits` - Create new habit
- `PUT /habits/{id}` - Update habit
- `DELETE /habits/{id}` - Delete habit (soft delete)

### Habit Logs
- `GET /habits/{id}/logs` - Get logs for a habit
- `POST /habits/{id}/logs` - Log habit completion
- `PUT /logs/{id}` - Update log
- `DELETE /logs/{id}` - Delete log

### Categories
- `GET /categories` - Get all categories
- `POST /categories` - Create category
- `DELETE /categories/{id}` - Delete category

### Reminders
- `GET /habits/{id}/reminders` - Get reminders for habit
- `POST /habits/{id}/reminders` - Create reminder
- `PUT /reminders/{id}` - Update reminder
- `DELETE /reminders/{id}` - Delete reminder

### Statistics
- `GET /stats` - Get statistics for all active habits

## Usage Guide

### Creating a Habit

1. Click **"Add Habit"** in the navigation
2. Fill in the habit details:
   - **Habit Name**: Name of the habit (required)
   - **Description**: Optional description
   - **Goal**: Target days per week (1-7)
   - **Color**: Visual indicator for the habit
3. Click **"Create Habit"**

### Logging a Habit

1. From the Dashboard or My Habits view
2. Click **"Log Today"** on the habit card
3. Habit is marked as completed for today

### Viewing Statistics

1. Navigate to **"Statistics"** tab
2. View:
   - Completion rates (doughnut chart)
   - Current streaks (bar chart)
   - Detailed habit summary

### Setting Reminders

- Reminders can be set via the API
- Future UI integration for reminder management

## Database Schema

### Habit Table
- `id`: Primary key
- `name`: Habit name
- `description`: Optional description
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp
- `goal`: Target days per week
- `color`: Visual color hex code
- `is_active`: Soft delete flag

### HabitLog Table
- `id`: Primary key
- `habit_id`: Foreign key to Habit
- `date`: When the habit was logged
- `completed`: Boolean completion status
- `notes`: Optional notes
- `created_at`: Creation timestamp

### Category Table
- `id`: Primary key
- `name`: Category name
- `color`: Color hex code
- `created_at`: Creation timestamp

### Reminder Table
- `id`: Primary key
- `habit_id`: Foreign key to Habit
- `time`: Reminder time (HH:MM format)
- `enabled`: Reminder status
- `created_at`: Creation timestamp

## Statistics Calculation

### Current Streak
Consecutive days with completed logs, calculated from today backwards.

### Longest Streak
Maximum consecutive days of completed logs throughout history.

### Completion Rate
Percentage of total logs that are marked as completed.

## Development

### Adding New Features

1. **Backend**: Modify `/routes.py` to add endpoints
2. **Models**: Update `/models.py` for new data structures
3. **Schemas**: Add Pydantic schemas in `/schemas.py`
4. **Frontend**: Update `/script.js` and `/index.html`

### Running in Development Mode

```bash
# Terminal 1: Start backend
cd backend
python main.py

# Terminal 2: Open browser to http://localhost:8000
```

### Debugging

- Backend errors: Check terminal output
- Frontend errors: Check browser developer console (F12)
- API errors: Use Swagger UI at `/docs` to test endpoints

## Deployment

For production deployment:

1. Set environment variables
2. Use production ASGI server (e.g., Gunicorn)
3. Set up HTTPS
4. Configure database backup strategy

## Future Enhancements

- User authentication and multi-user support
- Mobile app (React Native)
- Social features (share streaks, challenges)
- Advanced analytics and insights
- Export data (CSV, PDF)
- Habit recommendations based on patterns
- Integration with calendar applications

## Contributing

Contributions are welcome! Please ensure:
- Code follows PEP 8 style guide (Python)
- Frontend uses consistent formatting
- Database changes are backward compatible

## License

This project is open source. See LICENSE file for details.

## Support

For issues, questions, or suggestions:
1. Check the API documentation at `/docs`
2. Review the project structure and code comments
3. Create an issue in the repository

---

**Happy Habit Tracking! 🎯**
