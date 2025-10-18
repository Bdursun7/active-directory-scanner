"""
Computer service for Active Directory computer operations
"""
from typing import List, Optional
from ..models import ADComputer
from .base_service import BaseService


class ComputerService(BaseService):
    """
    Service for computer-related operations
    """
    
    def get_all(self, page: int = 1, page_size: int = 20) -> List[ADComputer]:
        """
        Get all computers with pagination
        """
        try:
            self._handle_neo4j_connection()
            computers = ADComputer.nodes.all()
            return list(computers)
        except Exception as e:
            self.logger.error(f"Error getting computers: {e}")
            raise
    
    def get_by_id(self, distinguished_name: str) -> Optional[ADComputer]:
        """
        Get computer by distinguished name
        """
        try:
            self._handle_neo4j_connection()
            return ADComputer.nodes.get_or_none(distinguished_name=distinguished_name)
        except Exception as e:
            self.logger.error(f"Error getting computer {distinguished_name}: {e}")
            raise
    
