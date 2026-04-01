from rest_framework import viewsets, permissions, status, serializers
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied, ValidationError
from django.db import transaction
from django.utils import timezone
from .models import Booking
from .serializers import BookingSerializer
from apps.trainers.models import Schedule

class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.select_related('client', 'trainer', 'schedule').all()
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def perform_create(self, serializer):
        client = self.request.user

        schedule = serializer.validated_data.get('schedule')
        if not schedule:
            raise ValidationError("Нету")

        trainer = serializer.validated_data.get('trainer')
        if not trainer:
            raise ValidationError("Нету тренера")

        if schedule.start < timezone.now():
            raise ValidationError("Нельзя раньше сейчас")

        if schedule.end <= schedule.start:
            raise ValidationError("Старт позже конца")

        exists = Booking.objects.filter(schedule=schedule, status='confirmed').exists()
        if exists:
            raise ValidationError("Слот занят")

        booking = serializer.save(client=client)
        schedule.is_available = False
        schedule.save()
        return booking

    def perform_update(self, serializer):
        instance = serializer.instance
        user = self.request.user
        
        if  instance.client == user:
            serializer.save()
        elif hasattr(user, 'trainer_profile') and instance.trainer == user.trainer_profile:
            serializer.save()
        else:
            raise PermissionDenied("You can only update your own bookings")

    def perform_destroy(self, instance):

        user = self.request.user
        if instance.client == user:
            instance.delete()
        elif hasattr(user, 'trainer_profile') and instance.trainer == user.trainer_profile:
            instance.delete()
        else:
            raise PermissionDenied("Можно только свое удалить")

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Booking.objects.select_related('client', 'trainer', 'schedule').all()
        if hasattr(user, 'trainer_profile'):
            from django.db.models import Q
            return Booking.objects.filter(
                Q(trainer=user.trainer_profile) | Q(client=user)
            ).select_related('client', 'trainer', 'schedule')
        return Booking.objects.filter(client=user).select_related('client', 'trainer', 'schedule')
