from django.contrib.auth import get_user_model
from rest_framework import serializers
from apps.trainers.models import TrainerProfile, Sport
User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id","username", "email", "is_trainer", "first_name","last_name", "phone")

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    bio = serializers.CharField(required=False, allow_blank=True)
    price = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, allow_null=True)
    sports = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        allow_empty=True
    )

    class Meta:
        model = User
        fields = ("username", "email", "password", "first_name", "last_name", "phone", "is_trainer", "bio", "price", "sports")

    def create(self, validated_data):
        password = validated_data.pop("password")
        bio = validated_data.pop("bio", "")
        price = validated_data.pop("price", None)
        sports_ids = validated_data.pop("sports", [])
        is_trainer = validated_data.get("is_trainer", False)
        
        # Создаем пользователя
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        
        # Если пользователь - тренер, создаем TrainerProfile
        if is_trainer:
            
            trainer_profile = TrainerProfile.objects.create(
                user=user,
                bio=bio,
                price=price
            )
            
            # Добавляем виды спорта, если они указаны
            if sports_ids:
                sports = Sport.objects.filter(id__in=sports_ids)
                trainer_profile.sports.set(sports)
        
        return user