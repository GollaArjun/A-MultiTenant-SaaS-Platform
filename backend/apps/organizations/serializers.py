"""
Serializers for organizations.
"""
from rest_framework import serializers
from apps.accounts.serializers import UserSerializer
from .models import Organization, OrganizationMembership


class OrganizationSerializer(serializers.ModelSerializer):
    """Serializer for organization details."""
    member_count = serializers.SerializerMethodField()

    class Meta:
        model = Organization
        fields = (
            'id', 'name', 'slug', 'logo', 'address', 'city', 'state',
            'zip_code', 'phone', 'email', 'website', 'is_active',
            'member_count', 'created_at',
        )
        read_only_fields = ('id', 'slug', 'created_at')

    def get_member_count(self, obj):
        return obj.memberships.filter(is_active=True).count()


class OrganizationCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating an organization."""

    class Meta:
        model = Organization
        fields = ('name', 'address', 'city', 'state', 'zip_code', 'phone', 'email', 'website')

    def create(self, validated_data):
        from core.utils import generate_unique_slug
        validated_data['slug'] = generate_unique_slug(Organization, validated_data['name'])
        return super().create(validated_data)


class MembershipSerializer(serializers.ModelSerializer):
    """Serializer for organization membership."""
    user = UserSerializer(read_only=True)
    organization = OrganizationSerializer(read_only=True)

    class Meta:
        model = OrganizationMembership
        fields = ('id', 'user', 'organization', 'role', 'is_active', 'joined_at')
        read_only_fields = ('id', 'joined_at')


class InviteMemberSerializer(serializers.Serializer):
    """Serializer for inviting a member to an organization."""
    email = serializers.EmailField(required=True)
    role = serializers.ChoiceField(
        choices=OrganizationMembership.ROLE_CHOICES,
        default='tenant',
    )
