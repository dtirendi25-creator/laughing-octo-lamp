from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, Table
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

# Association table for many-to-many relationship between habits and categories
habit_category = Table(
    'habit_category',
    Base.metadata,
    Column('habit_id', Integer, ForeignKey('habit.id')),
    Column('category_id', Integer, ForeignKey('category.id'))
)

class Habit(Base):
    __tablename__ = "habit"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    goal = Column(Integer, default=1)  # e.g., days per week
    color = Column(String, default="#3498db")
    is_active = Column(Boolean, default=True)
    
    # Relationships
    logs = relationship("HabitLog", back_populates="habit", cascade="all, delete-orphan")
    reminders = relationship("Reminder", back_populates="habit", cascade="all, delete-orphan")
    categories = relationship("Category", secondary=habit_category, back_populates="habits")

class HabitLog(Base):
    __tablename__ = "habit_log"

    id = Column(Integer, primary_key=True, index=True)
    habit_id = Column(Integer, ForeignKey("habit.id"), index=True)
    date = Column(DateTime, index=True)
    completed = Column(Boolean, default=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationship
    habit = relationship("Habit", back_populates="logs")

class Category(Base):
    __tablename__ = "category"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    color = Column(String, default="#95a5a6")
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationship
    habits = relationship("Habit", secondary=habit_category, back_populates="categories")

class Reminder(Base):
    __tablename__ = "reminder"

    id = Column(Integer, primary_key=True, index=True)
    habit_id = Column(Integer, ForeignKey("habit.id"), index=True)
    time = Column(String)  # Store as "HH:MM" format
    enabled = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationship
    habit = relationship("Habit", back_populates="reminders")
