from django.contrib.auth import get_user_model
from .models import *
from rest_framework import serializers
from ..users.serializers import UserSerializer
User = get_user_model()

class SportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sport
        fields = ("id", "name")


class TrainerProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    sports = SportSerializer(many=True, required=False)

    class Meta:
        model = TrainerProfile
        fields = ("id","user","bio","sports", "price")

class ScheduleSerializer(serializers.ModelSerializer):
    trainer = TrainerProfileSerializer(read_only=True)
    
    class Meta:
        model = Schedule
        fields = ("id","trainer","start","end","is_available")
