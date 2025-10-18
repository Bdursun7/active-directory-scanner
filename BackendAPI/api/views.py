"""
Django REST Framework views for Active Directory API
Bu modül AD objelerini yöneten REST API endpoint'lerini içerir
"""
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from django.core.paginator import Paginator
from django.conf import settings
from urllib.parse import unquote
from neomodel import db
import logging

from .models import ADUser, ADComputer, ADGroup, ACLPermission
from .serializers import (
    ADUserSerializer, 
    ADComputerSerializer, 
    ADGroupSerializer, 
    DashboardStatsSerializer,
)
from .exceptions import (
    handle_neo4j_exception,
    retry_on_failure,
    Neo4jConnectionException,
    DatabaseTimeoutException
)

logger = logging.getLogger(__name__)


class CustomPagination(PageNumberPagination):
    """
    Custom pagination class
    API endpoint'leri için sayfalama yapılandırması
    """
    page_size               = 20
    page_size_query_param   = 'page_size'
    max_page_size           = 100


@api_view(['GET'])
@handle_neo4j_exception
@retry_on_failure(max_retries=3, delay=1)
def dashboard_stats(request):
    """
    Dashboard istatistiklerini getirir
    User, Computer, Group ve Permission sayılarını döndürür
    """
    try:
        db.set_connection(settings.DATABASE_URL)
        
        logger.info("Fetching dashboard statistics from Neo4j")
        
        user_count          = len(ADUser.nodes.all())
        computer_count      = len(ADComputer.nodes.all())
        group_count         = len(ADGroup.nodes.all())
        permission_count    = len(ACLPermission.nodes.all())
        
        stats = {
            'user_count'        : user_count,
            'computer_count'    : computer_count,
            'group_count'       : group_count,
            'total_objects'     : user_count + computer_count + group_count,
            'total_permissions' : permission_count
        }
        
        logger.info(f"Dashboard stats retrieved: {stats}")
        serializer = DashboardStatsSerializer(stats)
        return Response(serializer.data)
        
    except Neo4jConnectionException as e:
        logger.error(f"Neo4j connection error: {str(e)}")
        raise
    except DatabaseTimeoutException as e:
        logger.error(f"Database timeout: {str(e)}")
        raise
    except Exception as e:
        logger.error(f"Unexpected error in dashboard_stats: {str(e)}")
        raise


@api_view(['GET'])
def users_list(request):
    """
    Tüm user'ları listeler
    Neomodel OGM kullanarak sayfalama ile user listesini döndürür
    """
    try:
        db.set_connection(settings.DATABASE_URL)
        
        users       = ADUser.nodes.all()
        users_list  = list(users)
        
        paginator   = CustomPagination()
        page        = paginator.paginate_queryset(users_list, request)
        
        if page is not None:
            serializer = ADUserSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)
        
        serializer = ADUserSerializer(users_list, many=True)
        return Response(serializer.data)
        
    except Exception as e:
        return Response(
            {'error': f'Failed to get users: {str(e)}'}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )



@api_view(['GET'])
def user_detail(request, distinguished_name):
    """
    Get user details by distinguished name from Neo4j
    """
    try:
        db.set_connection(settings.DATABASE_URL)
        decoded_name = unquote(distinguished_name)
        
        user = ADUser.nodes.get_or_none(distinguished_name=decoded_name)
        
        if not user:
            return Response(
                {'error': 'User not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = ADUserSerializer(user)
        return Response(serializer.data)
        
    except ADUser.DoesNotExist:
        return Response(
            {'error': 'User not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': f'Failed to get user: {str(e)}'}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )



@api_view(['GET'])
def computers_list(request):
    """
    List all computers with pagination using Neomodel OGM
    """
    try:
        db.set_connection(settings.DATABASE_URL)
        
        computers       = ADComputer.nodes.all()
        computers_list  = list(computers)
        
        paginator   = CustomPagination()
        page        = paginator.paginate_queryset(computers_list, request)
        
        if page is not None:
            serializer = ADComputerSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)
        
        serializer = ADComputerSerializer(computers_list, many=True)
        return Response(serializer.data)
        
    except Exception as e:
        return Response(
            {'error': f'Failed to get computers: {str(e)}'}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )



@api_view(['GET'])
def computer_detail(request, distinguished_name):
    """
    Get computer details by distinguished name from Neo4j
    """
    try:
        db.set_connection(settings.DATABASE_URL)
        decoded_name = unquote(distinguished_name)
        
        computer = ADComputer.nodes.get_or_none(distinguished_name=decoded_name)
        
        if not computer:
            return Response(
                {'error': 'Computer not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = ADComputerSerializer(computer)
        return Response(serializer.data)
        
    except ADComputer.DoesNotExist:
        return Response(
            {'error': 'Computer not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': f'Failed to get computer: {str(e)}'}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def groups_list(request):
    """
    List all groups with pagination using Neomodel OGM
    """
    try:
        db.set_connection(settings.DATABASE_URL)
        
        groups      = ADGroup.nodes.all()
        groups_list = list(groups)
        
        paginator   = CustomPagination()
        page        = paginator.paginate_queryset(groups_list, request)
        
        if page is not None:
            serializer = ADGroupSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)
        
        serializer = ADGroupSerializer(groups_list, many=True)
        return Response(serializer.data)
        
    except Exception as e:
        return Response(
            {'error': f'Failed to get groups: {str(e)}'}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )



@api_view(['GET'])
def group_detail(request, distinguished_name):
    """
    Get group details by distinguished name from Neo4j
    """
    try:
        db.set_connection(settings.DATABASE_URL)
        decoded_name = unquote(distinguished_name)
        
        group = ADGroup.nodes.get_or_none(distinguished_name=decoded_name)
        
        if not group:
            return Response(
                {'error': 'Group not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = ADGroupSerializer(group)
        return Response(serializer.data)
        
    except ADGroup.DoesNotExist:
        return Response(
            {'error': 'Group not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': f'Failed to get group: {str(e)}'}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

