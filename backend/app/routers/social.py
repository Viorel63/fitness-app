from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..auth import get_current_user
from .. import models

router = APIRouter(prefix="/social", tags=["Social"])


@router.get("/feed")
def get_feed(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """Лента активности друзей"""
    friend_ids = [
        f.friend_id for f in db.query(models.Friendship).filter(
            models.Friendship.user_id == current_user.id
        ).all()
    ]

    if not friend_ids:
        return []

    sessions = db.query(models.WorkoutSession).filter(
        models.WorkoutSession.user_id.in_(friend_ids),
        models.WorkoutSession.completed == True
    ).order_by(models.WorkoutSession.start_time.desc()).limit(20).all()

    return [
        {
            "username": s.user.username,
            "program": s.program.name if s.program else "Свободная тренировка",
            "duration_minutes": int((s.end_time - s.start_time).total_seconds() // 60) if s.end_time else None,
            "when": s.start_time,
        }
        for s in sessions
    ]


@router.post("/friends/{friend_id}")
def add_friend(friend_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    if friend_id == current_user.id:
        raise HTTPException(400, "Нельзя добавить себя")

    friend = db.query(models.User).filter(models.User.id == friend_id).first()
    if not friend:
        raise HTTPException(404, "Пользователь не найден")

    exists = db.query(models.Friendship).filter(
        models.Friendship.user_id == current_user.id,
        models.Friendship.friend_id == friend_id
    ).first()
    if exists:
        raise HTTPException(400, "Уже в друзьях")

    db.add(models.Friendship(user_id=current_user.id, friend_id=friend_id))
    db.commit()
    return {"message": f"{friend.username} добавлен в друзья"}


@router.get("/friends")
def get_friends(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    friends = db.query(models.Friendship).filter(
        models.Friendship.user_id == current_user.id
    ).all()
    return [
        {"id": f.friend_id, "username": f.user.username if f.user else None}
        for f in friends
    ]
