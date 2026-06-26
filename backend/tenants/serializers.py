from rest_framework import serializers

from accounts.models import User
from .models import Tenant


class TenantSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)

    class Meta:
        model = Tenant
        fields = [
            'id', 'user', 'username', 'first_name', 'last_name',
            'full_name', 'email', 'phone_number', 'address', 'created_at',
        ]
        read_only_fields = ['user']


class CreateTenantSerializer(serializers.Serializer):
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    username = serializers.CharField(max_length=150, required=False, allow_blank=True)
    email = serializers.EmailField()
    phone_number = serializers.CharField(max_length=20)
    address = serializers.CharField()

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError('A user with this email already exists.')
        if Tenant.objects.filter(email=value).exists():
            raise serializers.ValidationError('A tenant with this email already exists.')
        return value

    def validate_username(self, value):
        if value and User.objects.filter(username=value).exists():
            raise serializers.ValidationError('This username is already taken.')
        return value

    def create(self, validated_data):
        username = validated_data.get('username') or validated_data['email'].split('@')[0]
        base_username = username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f'{base_username}{counter}'
            counter += 1

        user = User(
            username=username,
            first_name=validated_data['first_name'],
            last_name=validated_data['last_name'],
            email=validated_data['email'],
            role='tenant',
            phone_number=validated_data['phone_number'],
            must_change_password=True,
        )
        user.set_password(validated_data['last_name'].upper())
        user.save()

        full_name = f"{validated_data['first_name']} {validated_data['last_name']}".strip()
        tenant = Tenant.objects.create(
            user=user,
            full_name=full_name,
            email=validated_data['email'],
            phone_number=validated_data['phone_number'],
            address=validated_data['address'],
        )
        return tenant
