"""
Views for organization management.
"""
from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema

from apps.accounts.models import User
from core.permissions import IsPropertyOwner, IsOrganizationMember
from .models import Organization, OrganizationMembership
from .serializers import (
    OrganizationSerializer,
    OrganizationCreateSerializer,
    MembershipSerializer,
    InviteMemberSerializer,
)


class OrganizationViewSet(viewsets.ModelViewSet):
    """
    CRUD operations for organizations.
    Users can view organizations they belong to.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = OrganizationSerializer

    def get_queryset(self):
        """Return organizations the user belongs to."""
        if self.request.user.is_superuser:
            return Organization.objects.all()
        return Organization.objects.filter(
            memberships__user=self.request.user,
            memberships__is_active=True,
        )

    def get_serializer_class(self):
        if self.action == 'create':
            return OrganizationCreateSerializer
        return OrganizationSerializer

    @extend_schema(summary="Create a new organization")
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        org = serializer.save()

        # Make the creator the owner
        OrganizationMembership.objects.create(
            user=request.user,
            organization=org,
            role='owner',
        )

        return Response(
            OrganizationSerializer(org).data,
            status=status.HTTP_201_CREATED,
        )

    @extend_schema(summary="Invite a member to the organization")
    @action(detail=True, methods=['post'], serializer_class=InviteMemberSerializer)
    def invite(self, request, pk=None):
        """Invite a user to join the organization."""
        org = self.get_object()
        serializer = InviteMemberSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data['email']
        role = serializer.validated_data['role']

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {'error': 'User with this email does not exist.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        membership, created = OrganizationMembership.objects.get_or_create(
            user=user,
            organization=org,
            defaults={'role': role},
        )

        if not created:
            return Response(
                {'error': 'User is already a member of this organization.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            MembershipSerializer(membership).data,
            status=status.HTTP_201_CREATED,
        )

    @extend_schema(summary="List members of the organization")
    @action(detail=True, methods=['get'])
    def members(self, request, pk=None):
        """List all members of the organization."""
        org = self.get_object()
        memberships = org.memberships.filter(is_active=True).select_related('user')
        serializer = MembershipSerializer(memberships, many=True)
        return Response(serializer.data)

    @extend_schema(summary="Remove a member from the organization")
    @action(detail=True, methods=['post'], url_path='remove-member')
    def remove_member(self, request, pk=None):
        """Remove a member from the organization."""
        org = self.get_object()
        user_id = request.data.get('user_id')

        if not user_id:
            return Response(
                {'error': 'user_id is required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            membership = OrganizationMembership.objects.get(
                user_id=user_id,
                organization=org,
            )
            membership.is_active = False
            membership.save()
            return Response({'message': 'Member removed successfully.'})
        except OrganizationMembership.DoesNotExist:
            return Response(
                {'error': 'Membership not found.'},
                status=status.HTTP_404_NOT_FOUND,
            )
