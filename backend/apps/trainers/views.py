from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied, NotFound
from django.utils import timezone
from .models import Sport, TrainerProfile, Schedule
from .serializers import SportSerializer, TrainerProfileSerializer, ScheduleSerializer
from drf_spectacular.utils import extend_schema

class SportViewSet(viewsets.ModelViewSet):
    queryset = Sport.objects.all()
    serializer_class = SportSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

class TrainerProfileViewSet(viewsets.ModelViewSet):
    queryset = TrainerProfile.objects.select_related('user').prefetch_related('sports', 'schedules').all()
    serializer_class = TrainerProfileSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        # Фильтруем только тренеров
        return TrainerProfile.objects.filter(
            user__is_trainer=True
        ).select_related('user').prefetch_related('sports', 'schedules')

    def perform_create(self, serializer):
        #ТОлько с тренер тру можно создать
        if not self.request.user.is_trainer:
            raise PermissionDenied("Только тренеры могут создать")
        serializer.save(user=self.request.user)

#Профиль тренера текущего юзера
    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def me(self, request):
        if not request.user.is_trainer:
            raise PermissionDenied("Только тренеры могут узнать")
        
        try:
            trainer_profile = TrainerProfile.objects.select_related('user').prefetch_related('sports', 'schedules').get(
                user=request.user
            )
            serializer = self.get_serializer(trainer_profile)
            return Response(serializer.data)
        except TrainerProfile.DoesNotExist:
            raise NotFound("-")

class ScheduleViewSet(viewsets.ModelViewSet):
    queryset = Schedule.objects.select_related('trainer').all()
    serializer_class = ScheduleSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Schedule.objects.select_related('trainer').all()

    def perform_create(self, serializer):
        # Только тренеры создают
        if not hasattr(self.request.user, 'trainer_profile'):
            raise PermissionDenied("Только тренеры создают")
        
        trainer = serializer.validated_data.get('trainer')
        if trainer and trainer.user != self.request.user:
            raise PermissionDenied("-")
        
        # If trainer not provided, use the requesting user's trainer profile
        if not trainer:
            serializer.save(trainer=self.request.user.trainer_profile)
        else:
            serializer.save()

    #только тренер может удалить
    def perform_destroy(self, instance):
        if instance.trainer.user != self.request.user and not self.request.user.is_staff:
            raise PermissionDenied("Нельзя")
        instance.delete()
