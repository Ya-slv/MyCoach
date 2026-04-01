from django.db import models
from django.contrib.auth import get_user_model
# Create your models here.

User = get_user_model()

class Sport(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name

class TrainerProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='trainer_profile')
    bio = models.TextField(blank=True)
    sports = models.ManyToManyField(Sport, blank=True, related_name="trainers")
    price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)

    def __str__(self):
        return f"{self.user.username}"

class Schedule(models.Model):

    trainer = models.ForeignKey(TrainerProfile, on_delete=models.CASCADE, related_name="schedules")
    start = models.DateTimeField()
    end = models.DateTimeField()
    is_available = models.BooleanField(default=True)

    class Meta:
        unique_together = ("trainer", "start", "end")

