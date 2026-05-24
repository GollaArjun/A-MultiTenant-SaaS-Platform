"""
URL routes for properties and units.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('', views.PropertyViewSet, basename='properties')

unit_router = DefaultRouter()
unit_router.register('', views.UnitViewSet, basename='units')

urlpatterns = [
    path('', include(router.urls)),
    path('units/', include(unit_router.urls)),
]
