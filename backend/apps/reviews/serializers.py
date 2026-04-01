from rest_framework import serializers
from .models import Review
from apps.users.serializers import UserSerializer
from apps.trainers.serializers import TrainerProfileSerializer


class ReviewSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    trainer = TrainerProfileSerializer(read_only=True)

    class Meta:
        model = Review
        fields = ["id", "user", "trainer", "content", "created_at"]
        read_only_fields = ("created_at", "user")

