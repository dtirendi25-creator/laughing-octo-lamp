from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from database import get_db
from models import Habit, HabitLog, Category, Reminder
from schemas import (
    HabitCreate, HabitUpdate, HabitResponse, HabitWithStats,
    HabitLogCreate, HabitLogUpdate, HabitLogResponse,
    CategoryCreate, CategoryResponse,
    ReminderCreate, ReminderUpdate, ReminderResponse,
    HabitStats
)

router = APIRouter()

# ==================== HABIT ENDPOINTS ====================

@router.post("/habits", response_model=HabitResponse)
def create_habit(habit: HabitCreate, db: Session = Depends(get_db)):
    """Create a new habit"""
    db_habit = Habit(**habit.dict())
    db.add(db_habit)
    db.commit()
    db.refresh(db_habit)
    return db_habit

@router.get("/habits", response_model=list[HabitResponse])
def get_habits(db: Session = Depends(get_db)):
    """Get all habits"""
    habits = db.query(Habit).filter(Habit.is_active == True).all()
    return habits

@router.get("/habits/{habit_id}", response_model=HabitWithStats)
def get_habit(habit_id: int, db: Session = Depends(get_db)):
    """Get a specific habit with statistics"""
    habit = db.query(Habit).filter(Habit.id == habit_id).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    
    # Calculate statistics
    stats = calculate_habit_stats(habit, db)
    response = HabitWithStats(**habit.__dict__)
    response.current_streak = stats["current_streak"]
    response.longest_streak = stats["longest_streak"]
    response.total_completed = stats["total_completed"]
    response.completion_rate = stats["completion_rate"]
    
    return response

@router.put("/habits/{habit_id}", response_model=HabitResponse)
def update_habit(habit_id: int, habit: HabitUpdate, db: Session = Depends(get_db)):
    """Update a habit"""
    db_habit = db.query(Habit).filter(Habit.id == habit_id).first()
    if not db_habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    
    update_data = habit.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_habit, field, value)
    
    db_habit.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_habit)
    return db_habit

@router.delete("/habits/{habit_id}")
def delete_habit(habit_id: int, db: Session = Depends(get_db)):
    """Delete a habit (soft delete)"""
    db_habit = db.query(Habit).filter(Habit.id == habit_id).first()
    if not db_habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    
    db_habit.is_active = False
    db.commit()
    return {"message": "Habit deleted"}

# ==================== HABIT LOG ENDPOINTS ====================

@router.post("/habits/{habit_id}/logs", response_model=HabitLogResponse)
def log_habit(habit_id: int, log: HabitLogCreate, db: Session = Depends(get_db)):
    """Log a habit completion"""
    habit = db.query(Habit).filter(Habit.id == habit_id).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    
    db_log = HabitLog(habit_id=habit_id, **log.dict())
    db.add(db_log)
    db.commit()
    db.refresh(db_log)
    return db_log

@router.get("/habits/{habit_id}/logs", response_model=list[HabitLogResponse])
def get_habit_logs(habit_id: int, days: int = 30, db: Session = Depends(get_db)):
    """Get habit logs for the last N days"""
    start_date = datetime.utcnow() - timedelta(days=days)
    logs = db.query(HabitLog).filter(
        HabitLog.habit_id == habit_id,
        HabitLog.date >= start_date
    ).all()
    return logs

@router.put("/logs/{log_id}", response_model=HabitLogResponse)
def update_habit_log(log_id: int, log: HabitLogUpdate, db: Session = Depends(get_db)):
    """Update a habit log"""
    db_log = db.query(HabitLog).filter(HabitLog.id == log_id).first()
    if not db_log:
        raise HTTPException(status_code=404, detail="Log not found")
    
    update_data = log.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_log, field, value)
    
    db.commit()
    db.refresh(db_log)
    return db_log

@router.delete("/logs/{log_id}")
def delete_habit_log(log_id: int, db: Session = Depends(get_db)):
    """Delete a habit log"""
    db_log = db.query(HabitLog).filter(HabitLog.id == log_id).first()
    if not db_log:
        raise HTTPException(status_code=404, detail="Log not found")
    
    db.delete(db_log)
    db.commit()
    return {"message": "Log deleted"}

# ==================== CATEGORY ENDPOINTS ====================

@router.post("/categories", response_model=CategoryResponse)
def create_category(category: CategoryCreate, db: Session = Depends(get_db)):
    """Create a new category"""
    db_category = Category(**category.dict())
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category

@router.get("/categories", response_model=list[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    """Get all categories"""
    categories = db.query(Category).all()
    return categories

@router.delete("/categories/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db)):
    """Delete a category"""
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    db.delete(category)
    db.commit()
    return {"message": "Category deleted"}

# ==================== REMINDER ENDPOINTS ====================

@router.post("/habits/{habit_id}/reminders", response_model=ReminderResponse)
def create_reminder(habit_id: int, reminder: ReminderCreate, db: Session = Depends(get_db)):
    """Create a reminder for a habit"""
    habit = db.query(Habit).filter(Habit.id == habit_id).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    
    db_reminder = Reminder(habit_id=habit_id, **{k: v for k, v in reminder.dict().items() if k != "habit_id"})
    db.add(db_reminder)
    db.commit()
    db.refresh(db_reminder)
    return db_reminder

@router.get("/habits/{habit_id}/reminders", response_model=list[ReminderResponse])
def get_reminders(habit_id: int, db: Session = Depends(get_db)):
    """Get reminders for a habit"""
    reminders = db.query(Reminder).filter(Reminder.habit_id == habit_id).all()
    return reminders

@router.put("/reminders/{reminder_id}", response_model=ReminderResponse)
def update_reminder(reminder_id: int, reminder: ReminderUpdate, db: Session = Depends(get_db)):
    """Update a reminder"""
    db_reminder = db.query(Reminder).filter(Reminder.id == reminder_id).first()
    if not db_reminder:
        raise HTTPException(status_code=404, detail="Reminder not found")
    
    update_data = reminder.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_reminder, field, value)
    
    db.commit()
    db.refresh(db_reminder)
    return db_reminder

@router.delete("/reminders/{reminder_id}")
def delete_reminder(reminder_id: int, db: Session = Depends(get_db)):
    """Delete a reminder"""
    db_reminder = db.query(Reminder).filter(Reminder.id == reminder_id).first()
    if not db_reminder:
        raise HTTPException(status_code=404, detail="Reminder not found")
    
    db.delete(db_reminder)
    db.commit()
    return {"message": "Reminder deleted"}

# ==================== STATISTICS ENDPOINTS ====================

@router.get("/stats", response_model=list[HabitStats])
def get_stats(db: Session = Depends(get_db)):
    """Get statistics for all active habits"""
    habits = db.query(Habit).filter(Habit.is_active == True).all()
    stats = []
    for habit in habits:
        stat = calculate_habit_stats(habit, db)
        stats.append(HabitStats(
            habit_id=habit.id,
            habit_name=habit.name,
            current_streak=stat["current_streak"],
            longest_streak=stat["longest_streak"],
            total_completed=stat["total_completed"],
            total_logs=stat["total_logs"],
            completion_rate=stat["completion_rate"]
        ))
    return stats

# ==================== HELPER FUNCTIONS ====================

def calculate_habit_stats(habit: Habit, db: Session) -> dict:
    """Calculate streak and statistics for a habit"""
    logs = db.query(HabitLog).filter(HabitLog.habit_id == habit.id).order_by(HabitLog.date.desc()).all()
    
    total_completed = sum(1 for log in logs if log.completed)
    total_logs = len(logs)
    completion_rate = (total_completed / total_logs * 100) if total_logs > 0 else 0
    
    # Calculate current streak
    current_streak = 0
    today = datetime.utcnow().date()
    
    for i, log in enumerate(logs):
        log_date = log.date.date() if hasattr(log.date, 'date') else log.date
        expected_date = today - timedelta(days=i)
        
        if log_date == expected_date and log.completed:
            current_streak += 1
        else:
            break
    
    # Calculate longest streak
    longest_streak = 0
    temp_streak = 0
    
    for log in reversed(logs):
        if log.completed:
            temp_streak += 1
            longest_streak = max(longest_streak, temp_streak)
        else:
            temp_streak = 0
    
    return {
        "current_streak": current_streak,
        "longest_streak": longest_streak,
        "total_completed": total_completed,
        "total_logs": total_logs,
        "completion_rate": completion_rate
    }
