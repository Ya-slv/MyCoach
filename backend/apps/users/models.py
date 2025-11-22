from django.db import models
from django.contrib.auth.models import AbstractUser
# Create your models here.

class User(AbstractUser):
    
    is_trainer = models.BooleanField(default=False)
    phone = models.CharField(max_length=16)

    def __str__(self):
        return self.username
