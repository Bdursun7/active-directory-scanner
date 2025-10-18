"""
Group service for Active Directory group operations
"""
from typing import List, Optional
from ..models import ADGroup
from .base_service import BaseService


class GroupService(BaseService):
    """
    Service for group-related operations
    """
    
    def get_all(self, page: int = 1, page_size: int = 20) -> List[ADGroup]:
        """
        Get all groups with pagination
        """
        try:
            self._handle_neo4j_connection()
            groups = ADGroup.nodes.all()
            return list(groups)
        except Exception as e:
            self.logger.error(f"Error getting groups: {e}")
            raise
    
    def get_by_id(self, distinguished_name: str) -> Optional[ADGroup]:
        """
        Get group by distinguished name
        """
        try:
            self._handle_neo4j_connection()
            return ADGroup.nodes.get_or_none(distinguished_name=distinguished_name)
        except Exception as e:
            self.logger.error(f"Error getting group {distinguished_name}: {e}")
            raise
    
