from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from ..database import get_db
from ..auth import get_current_user
from .. import models

router = APIRouter(prefix="/users", tags=["Users"])


class UserUpdate(BaseModel):
    height: Optional[int] = None
    weight: Optional[float] = None
    age: Optional[int] = None
    fitness_goal: Optional[str] = None
    username: Optional[str] = None


def user_response(user):
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "height": user.height,
        "weight": user.weight,
        "age": user.age,
        "fitness_goal": user.fitness_goal,
        "is_premium": user.is_premium,
        "joined_at": user.created_at,
    }


@router.get("/me")
def get_me(current_user=Depends(get_current_user)):
    return user_response(current_user)


@router.patch("/me")
def update_me(data: UserUpdate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    for field, value in data.dict(exclude_none=True).items():
        setattr(current_user, field, value)
    db.commit()
    db.refresh(current_user)
    return user_response(current_user)


@router.get("/by-username/{username}")
def get_user_by_username(username: str, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        raise HTTPException(404, "Пользователь не найден")
    return user_response(user)


@router.get("/{user_id}")
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(404, "Пользователь не найден")
    return user_response(user)


@router.get("/")
def get_all_users(db: Session = Depends(get_db)):
    users = db.query(models.User).all()
    return [{"id": u.id, "username": u.username, "fitness_goal": u.fitness_goal} for u in users]
