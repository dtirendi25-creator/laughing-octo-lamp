from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

# Category Schemas
class CategoryBase(BaseModel):
    name: str
    color: str = "#95a5a6"

class CategoryCreate(CategoryBase):
    pass

class CategoryResponse(CategoryBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Reminder Schemas
class ReminderBase(BaseModel):
    time: str  # Format: "HH:MM"
    enabled: bool = True

class ReminderCreate(ReminderBase):
    habit_id: int

class ReminderUpdate(BaseModel):
    time: Optional[str] = None
    enabled: Optional[bool] = None

class ReminderResponse(ReminderBase):
    id: int
    habit_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Habit Log Schemas
class HabitLogBase(BaseModel):
    date: datetime
    completed: bool
    notes: Optional[str] = None

class HabitLogCreate(BaseModel):
    date: datetime
    completed: bool = True
    notes: Optional[str] = None

class HabitLogUpdate(BaseModel):
    completed: Optional[bool] = None
    notes: Optional[str] = None

class HabitLogResponse(HabitLogBase):
    id: int
    habit_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Habit Schemas
class HabitBase(BaseModel):
    name: str
    description: Optional[str] = None
    goal: int = 1
    color: str = "#3498db"
    is_active: bool = True

class HabitCreate(HabitBase):
    pass

class HabitUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    goal: Optional[int] = None
    color: Optional[str] = None
    is_active: Optional[bool] = None

class HabitResponse(HabitBase):
    id: int
    created_at: datetime
    updated_at: datetime
    logs: List[HabitLogResponse] = []
    reminders: List[ReminderResponse] = []
    categories: List[CategoryResponse] = []
    
    class Config:
        from_attributes = True

class HabitWithStats(HabitResponse):
    current_streak: int = 0
    longest_streak: int = 0
    total_completed: int = 0
    completion_rate: float = 0.0

# Statistics Schema
class HabitStats(BaseModel):
    habit_id: int
    habit_name: str
    current_streak: int
    longest_streak: int
    total_completed: int
    total_logs: int
    completion_rate: float
