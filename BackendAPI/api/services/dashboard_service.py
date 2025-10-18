"""
Dashboard service for statistics and analytics
"""
from typing import Dict, Any
from .base_service import BaseService
from ..models import ADUser, ADComputer, ADGroup, ACLPermission


class DashboardService(BaseService):
    """
    Service for dashboard statistics
    """
    
    def get_dashboard_stats(self) -> Dict[str, Any]:
        """
        Get dashboard statistics
        """
        try:
            self._handle_neo4j_connection()
            
            # Get counts for each entity type
            user_count      = self._get_entity_count("ADUser")
            computer_count  = self._get_entity_count("ADComputer")
            group_count     = self._get_entity_count("ADGroup")
            
            # Get total permissions count
            permissions_count = self._get_permissions_count()
            
            return {
                "user_count"        : user_count,
                "computer_count"    : computer_count,
                "group_count"       : group_count,
                "total_objects"     : user_count + computer_count + group_count,
                "total_permissions" : permissions_count
            }
        except Exception as e:
            self.logger.error(f"Error getting dashboard stats: {e}")
            raise
    
    def _get_entity_count(self, entity_type: str) -> int:
        """
        Get count of specific entity type using Neomodel OGM
        """
        try:
            if entity_type == "ADUser":
                return ADUser.nodes.count()
            elif entity_type == "ADComputer":
                return ADComputer.nodes.count()
            elif entity_type == "ADGroup":
                return ADGroup.nodes.count()
            else:
                return 0
        except Exception as e:
            self.logger.error(f"Error getting {entity_type} count: {e}")
            return 0
    
    def _get_permissions_count(self) -> int:
        """
        Get total permissions count using Neomodel OGM
        """
        try:
            return ACLPermission.nodes.count()
        except Exception as e:
            self.logger.error(f"Error getting permissions count: {e}")
            return 0
