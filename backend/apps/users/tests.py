# tests.py - Unit тесты для приложения users
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import UserSerializer
User = get_user_model()

#Для модельки юзера
class UserModelTest(TestCase):
    
    def setUp(self):
        #Начальные настройки
        self.user_data = {
            'username': 'user',
            'email': 'test@example.com',
            'password': '12345678',
            'phone': '+79991234567',
            'first_name': 'Test',
            'last_name': 'User'
        }
    # Создание юзера
    def test_create_user(self):
        user = User.objects.create_user(**self.user_data)
        self.assertEqual(user.username, 'user')
        self.assertEqual(user.email, 'test@example.com')
        self.assertEqual(user.phone, '+79991234567')
        self.assertFalse(user.is_trainer)
        self.assertTrue(user.check_password('12345678'))
    # по приколу)
    def test_user_str(self):
        user = User.objects.create_user(**self.user_data)
        self.assertEqual(str(user), 'user')
    # По умолчанию не тренер
    def test_user_is_trainer_default(self):
        user = User.objects.create_user(**self.user_data)
        self.assertFalse(user.is_trainer)
    
    #Уникальность телефона
    def test_phone_unique(self):
        User.objects.create_user(**self.user_data)
        with self.assertRaises(Exception):
            User.objects.create_user(
                username='a',
                email='another@example.com',
                password='12345678',
                phone='+79991234567'
            )

#Для сериализатора
class UserSerializerTest(TestCase):
    
    def setUp(self):
        self.user = User.objects.create_user(
            username='user',
            email='test@example.com',
            password='12345678',
            phone='+79991234567',
            first_name='Test',
            last_name='User',
            is_trainer=True
        )
    # для обычного
    def test_user_serializer(self):
        serializer = UserSerializer(self.user)
        data = serializer.data
        
        self.assertEqual(data['username'], 'user')
        self.assertEqual(data['email'], 'test@example.com')
        self.assertEqual(data['phone'], '+79991234567')
        self.assertEqual(data['first_name'], 'Test')
        self.assertEqual(data['last_name'], 'User')
        self.assertTrue(data['is_trainer'])

    # для регистрации
    def test_register_serializer(self):
        from .serializers import RegisterSerializer
        data = {
            'username': 'newuser',
            'email': 'new@example.com',
            'password': '12345678',
            'phone': '+79991234568',
            'first_name': 'New',
            'last_name': 'User'
        }
        serializer = RegisterSerializer(data=data)
        self.assertTrue(serializer.is_valid())
        
        user = serializer.save()
        self.assertEqual(user.username, 'newuser')
        self.assertTrue(user.check_password('12345678'))
        self.assertFalse(user.is_trainer)
    
#для вьюх
class UserViewSetTest(TestCase):
    # настройки
    def setUp(self):
        
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='user1',
            email='test1@example.com',
            password='12345678',
            phone='+79991234567'
        )
    #Получение токена
    def get_auth_token(self, user):
        refresh = RefreshToken.for_user(user)
        return str(refresh.access_token)
    
    #Тест на авторизацию
    def test_list_users_requires_auth(self):
        response = self.client.get('/api/users/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
    
    #Тест на получение юзера
    def test_list_users_authenticated(self):
        token = self.get_auth_token(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        response = self.client.get('/api/users/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreater(len(response.data['results']), 0)
    
    #Тест на конкретного юзера
    def test_retrieve_user(self):
        token = self.get_auth_token(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        response = self.client.get(f'/api/users/{self.user.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], 'user1')
    
#Тесты на вьюху с регистром
class RegisterViewSetTest(TestCase):
    #Настройка
    def setUp(self):

        self.client = APIClient()
    #Регистрация
    def test_register_user_success(self):
        data = {
            'username': 'newuser',
            'email': 'new@example.com',
            'password': '12345678',
            'phone': '+79991234567',
            'first_name': 'New',
            'last_name': 'User'
        }
        response = self.client.post('/api/register/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['username'], 'newuser')
        self.assertIn('id', response.data)
        
        # Проверяем, что пользователь создан в БД
        user = User.objects.get(username='newuser')
        self.assertTrue(user.check_password('12345678'))
        self.assertFalse(user.is_trainer)
   
    #Тест на тренера с профилем
    def test_register_trainer_with_profile(self):
        from apps.trainers.models import TrainerProfile, Sport
        
        sport = Sport.objects.create(name='Футбол')
        data = {
            'username': 'trainer',
            'email': 'trainer@example.com',
            'password': 'trainerpass123',
            'phone': '+79991234569',
            'first_name': 'Trainer',
            'last_name': 'User',
            'is_trainer': True,
            'bio': 'Опытный тренер',
            'price': 1500.00,
            'sports': [sport.id]
        }
        response = self.client.post('/api/register/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Проверяем, что пользователь создан
        user = User.objects.get(username='trainer')
        self.assertTrue(user.is_trainer)
        
        # Проверяем, что профиль тренера создан
        trainer_profile = TrainerProfile.objects.get(user=user)
        self.assertEqual(trainer_profile.bio, 'Опытный тренер')
        self.assertEqual(trainer_profile.price, 1500.00)
        self.assertEqual(trainer_profile.sports.count(), 1)
        self.assertIn(sport, trainer_profile.sports.all())


    def get_auth_token(self, user):
        refresh = RefreshToken.for_user(user)
        return str(refresh.access_token)

#Тест endpoint /users/me/
    def test_user_me_endpoint(self):
        user = User.objects.create_user(
            username='meuser',
            email='me@example.com',
            password='pass123',
            phone='+79991234580'
        )
        token = self.get_auth_token(user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        response = self.client.get('/api/users/me/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], 'meuser')
        self.assertEqual(response.data['id'], user.id)
    # несколько видов спорта
    def test_register_trainer_with_multiple_sports(self):
        from apps.trainers.models import Sport
        sport1 = Sport.objects.create(name='Футбол')
        sport2 = Sport.objects.create(name='Баскетбол')
        sport3 = Sport.objects.create(name='Теннис')
        
        data = {
            'username': 'multisport',
            'email': 'multisport@example.com',
            'password': 'pass123',
            'phone': '+79991234576',
            'first_name': 'Multi',
            'last_name': 'Sport',
            'is_trainer': True,
            'bio': 'Тренер по нескольким видам спорта',
            'price': 2000.00,
            'sports': [sport1.id, sport2.id, sport3.id]
        }
        response = self.client.post('/api/register/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        user = User.objects.get(username='multisport')
        trainer_profile = user.trainer_profile
        self.assertEqual(trainer_profile.sports.count(), 3)
        self.assertIn(sport1, trainer_profile.sports.all())
        self.assertIn(sport2, trainer_profile.sports.all())
        self.assertIn(sport3, trainer_profile.sports.all())
    #Пустой список спорта
    def test_register_trainer_with_empty_sports_list(self):
        data = {
            'username': 'nosports',
            'email': 'nosports@example.com',
            'password': 'pass123',
            'phone': '+79991234578',
            'is_trainer': True,
            'bio': 'Тренер без видов спорта',
            'sports': []
        }
        response = self.client.post('/api/register/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        user = User.objects.get(username='nosports')
        trainer_profile = user.trainer_profile
        self.assertEqual(trainer_profile.sports.count(), 0)
    
