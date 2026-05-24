from django.urls import path
from . import views

urlpatterns = [
    path('analytics/', views.DashboardAnalyticsView.as_view(), name='dashboard-analytics'),
]
