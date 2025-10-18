"""
URL routing for Active Directory API
"""
from django.urls import path
from . import views

urlpatterns = [
    # Dashboard
    path('dashboard/', views.dashboard_stats, name='dashboard_stats'),
    
    # Users
    path('users/', views.users_list, name='users_list'),
    path('users/<str:distinguished_name>/', views.user_detail, name='user_detail'),
    
    # Computers
    path('computers/', views.computers_list, name='computers_list'),
    path('computers/<str:distinguished_name>/', views.computer_detail, name='computer_detail'),
    
    # Groups
    path('groups/', views.groups_list, name='groups_list'),
    path('groups/<str:distinguished_name>/', views.group_detail, name='group_detail'),
]
