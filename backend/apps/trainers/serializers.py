from django.contrib.auth import get_user_model
from .models import *
from rest_framework import serializers

User = get_user_model()

class SportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sport
        fields = ("id", "name")

class UserBasicSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id","username","first_name","last_name", "phone")

class TrainerProfileSerializer(serializers.ModelSerializer):
    user = UserBasicSerializer(read_only=True)
    sports = SportSerializer(many=True, required=False)

    class Meta:
        model = TrainerProfile
        fields = ("id","user","bio","sports","price", "phone")

    def create(self, validated_data):

        sports_data = validated_data.pop("sports", None)
        trainer = TrainerProfile.objects.create(**validated_data)
        if sports_data:
            for s in sports_data:
                sport_obj, _ = Sport.objects.get_or_create(name=s.get("name"))
                trainer.sports.add(sport_obj)
        return trainer

class ScheduleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Schedule
        fields = ("id","trainer","start","end","is_available")
        read_only_fields = ("is_available")

    def validate(self, data):

        start = data.get("start")
        end = data.get("end")
        if start and end and start >= end:
            raise serializers.ValidationError("Поле 'start' должно быть раньше 'end'.")
        return data