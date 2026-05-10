from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from ..database import get_db
from .. import models

router = APIRouter(prefix="/exercises", tags=["Exercises"])


@router.get("/")
def get_exercises(
    type: Optional[str] = None,
    difficulty: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Exercise)
    if type:
        query = query.filter(models.Exercise.type == type)
    if difficulty:
        query = query.filter(models.Exercise.difficulty == difficulty)
    return query.all()


@router.get("/{exercise_id}")
def get_exercise(exercise_id: int, db: Session = Depends(get_db)):
    exercise = db.query(models.Exercise).filter(models.Exercise.id == exercise_id).first()
    if not exercise:
        raise HTTPException(404, "Упражнение не найдено")
    return exercise


@router.get("/{exercise_id}/live")
def get_live_count(exercise_id: int, db: Session = Depends(get_db)):
    exercise = db.query(models.Exercise).filter(models.Exercise.id == exercise_id).first()
    if not exercise:
        raise HTTPException(404, "Упражнение не найдено")
    count = db.query(models.LiveSession).filter(
        models.LiveSession.exercise_id == exercise_id,
        models.LiveSession.is_active == True
    ).count()
    return {
        "exercise_id": exercise_id,
        "exercise_name": exercise.name,
        "active_users": count,
        "message": f"Сейчас делают {exercise.name}: {count} чел."
    }
