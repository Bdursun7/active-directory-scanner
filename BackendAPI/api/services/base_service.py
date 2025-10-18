"""
Base service class for common functionality
"""
from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional
from neomodel import db
import logging

logger = logging.getLogger(__name__)


class BaseService(ABC):
    """
    Abstract base service class
    """
    
    def __init__(self):
        self.logger = logging.getLogger(self.__class__.__name__)
    
    def _execute_cypher(self, query: str, params: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """
        Execute Cypher query with error handling
        """
        try:
            results, meta = db.cypher_query(query, params or {})
            return [dict(zip(meta, row)) for row in results]
        except Exception as e:
            self.logger.error(f"Error executing Cypher query: {e}")
            raise
    
    def _handle_neo4j_connection(self):
        """
        Ensure Neo4j connection is established
        """
        try:
            from django.conf import settings
            db.set_connection(settings.DATABASE_URL)
        except Exception as e:
            self.logger.error(f"Error setting Neo4j connection: {e}")
            raise
    
    @abstractmethod
    def get_all(self, **kwargs) -> List[Any]:
        """
        Get all entities
        """
        pass
    
    @abstractmethod
    def get_by_id(self, entity_id: str) -> Optional[Any]:
        """
        Get entity by ID
        """
        pass
