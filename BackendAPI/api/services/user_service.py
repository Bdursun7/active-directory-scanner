"""
User service for Active Directory user operations
"""
from typing import List, Optional
from ..models import ADUser
from .base_service import BaseService


class UserService(BaseService):
    """
    Service for user-related operations
    """
    
    def get_all(self, page: int = 1, page_size: int = 20) -> List[ADUser]:
        """
        Get all users with pagination
        """
        try:
            self._handle_neo4j_connection()
            users = ADUser.nodes.all()
            return list(users)
        except Exception as e:
            self.logger.error(f"Error getting users: {e}")
            raise
    
    def get_by_id(self, distinguished_name: str) -> Optional[ADUser]:
        """
        Get user by distinguished name
        """
        try:
            self._handle_neo4j_connection()
            return ADUser.nodes.get_or_none(distinguished_name=distinguished_name)
        except Exception as e:
            self.logger.error(f"Error getting user {distinguished_name}: {e}")
            raise
    
