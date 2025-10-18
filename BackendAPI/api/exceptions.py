"""
Custom exceptions for Active Directory API
"""
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler
import logging

logger = logging.getLogger(__name__)


class ADAPIException(Exception):
    """Base exception for AD API"""
    def __init__(self, message, status_code=status.HTTP_500_INTERNAL_SERVER_ERROR):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)


class Neo4jConnectionException(ADAPIException):
    """Neo4j connection related exceptions"""
    def __init__(self, message="Neo4j connection failed"):
        super().__init__(message, status.HTTP_503_SERVICE_UNAVAILABLE)


class DatabaseTimeoutException(ADAPIException):
    """Database timeout exceptions"""
    def __init__(self, message="Database operation timed out"):
        super().__init__(message, status.HTTP_504_GATEWAY_TIMEOUT)






def handle_neo4j_exception(func):
    """
    Decorator to handle Neo4j exceptions
    """
    def wrapper(*args, **kwargs):
        try:
            return func(*args, **kwargs)
        except Exception as e:
            logger.error(f"Neo4j operation failed: {str(e)}")
            if "connection" in str(e).lower():
                raise Neo4jConnectionException(f"Neo4j connection failed: {str(e)}")
            elif "timeout" in str(e).lower():
                raise DatabaseTimeoutException(f"Database operation timed out: {str(e)}")
            else:
                raise ADAPIException(f"Database operation failed: {str(e)}")
    return wrapper


def retry_on_failure(max_retries=3, delay=1):
    """
    Decorator to retry operations on failure
    """
    def decorator(func):
        def wrapper(*args, **kwargs):
            last_exception = None
            
            for attempt in range(max_retries):
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    last_exception = e
                    if attempt < max_retries - 1:
                        logger.warning(f"Attempt {attempt + 1} failed, retrying in {delay}s: {str(e)}")
                        import time
                        time.sleep(delay)
                    else:
                        logger.error(f"All {max_retries} attempts failed")
                        break
            
            raise last_exception
        return wrapper
    return decorator
