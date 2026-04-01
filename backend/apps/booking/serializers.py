from rest_framework import serializers
from .models import Booking
from apps.users.serializers import UserSerializer
from apps.trainers.serializers import TrainerProfileSerializer, ScheduleSerializer
from apps.trainers.models import TrainerProfile, Schedule


class BookingSerializer(serializers.ModelSerializer):
    client = UserSerializer(read_only=True)
    trainer = TrainerProfileSerializer(read_only=True)
    schedule = ScheduleSerializer(read_only=True)

    trainer_id = serializers.PrimaryKeyRelatedField(source="trainer", queryset=TrainerProfile.objects.all(), write_only=True)
    schedule_id = serializers.PrimaryKeyRelatedField(source="schedule", queryset=Schedule.objects.all(), write_only=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "client",
            "trainer",
            "schedule",
            "trainer_id",
            "schedule_id",
            "status",
            "created_at",
        ]
        read_only_fields = ("created_at", "client")
