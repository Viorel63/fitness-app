"""Заполняет БД тестовыми упражнениями. Запуск: python -m app.seed"""
from .database import SessionLocal, engine
from . import models

def seed():
    models.Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    if db.query(models.Exercise).count() > 0:
        print("База уже заполнена, пропускаем.")
        db.close()
        return

    exercises = [
        ("Приседания", "Базовое упражнение для ног", "home", "beginner", "Ноги, ягодицы"),
        ("Отжимания", "Грудь и трицепс", "home", "beginner", "Грудь, трицепс"),
        ("Планка", "Статическое упражнение на кор", "home", "beginner", "Пресс, кор"),
        ("Подтягивания", "Спина и бицепс", "gym", "intermediate", "Спина, бицепс"),
        ("Жим штанги лёжа", "Основное упражнение на грудь", "gym", "intermediate", "Грудь, трицепс, плечи"),
        ("Становая тяга", "Упражнение для всего тела", "gym", "advanced", "Спина, ноги, кор"),
        ("Берпи", "Кардио + силовое", "home", "intermediate", "Всё тело"),
        ("Выпады", "Упражнение для ног", "home", "beginner", "Ноги, ягодицы"),
    ]

    for name, desc, type_, diff, muscles in exercises:
        db.add(models.Exercise(
            name=name, description=desc, type=type_,
            difficulty=diff, target_muscles=muscles
        ))

    db.commit()
    db.close()
    print(f"✅ Добавлено {len(exercises)} упражнений")

if __name__ == "__main__":
    seed()
