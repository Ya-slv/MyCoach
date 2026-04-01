from django.db import models
from django.contrib.auth import get_user_model
from ..trainers.models import TrainerProfile, Schedule
# Create your models here.
User = get_user_model()
#Моделька для брони
class Booking(models.Model):
    client = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookings')
    trainer = models.ForeignKey(TrainerProfile, on_delete=models.CASCADE, related_name='bookings')
    created_at = models.DateField(auto_now_add=True)
    schedule = models.ForeignKey(Schedule, on_delete=models.CASCADE, related_name='bookings')
    STATUS = (
        ('pending', 'Ожидание'),
        ('confirmed', 'Подтверждено'),
        ('cancelled', 'Отменено'),
    )
    status = models.CharField(max_length=20, choices=STATUS, default='pending')