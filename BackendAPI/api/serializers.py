"""
Django REST Framework serializers for Active Directory objects
Bu modül AD objelerini JSON formatına dönüştüren serializer'ları içerir
"""
from rest_framework import serializers
from .models import ADUser, ADComputer, ADGroup, ACLPermission
from datetime import timedelta


class ACLPermissionSerializer(serializers.Serializer):
    """
    ACL Permission serializer
    GenericAll, WriteDacl, ForceChangePassword yetkilerini serialize eder
    """
    trustee_sid     = serializers.CharField()
    trustee_name    = serializers.CharField(allow_blank=True)
    trustee_type    = serializers.CharField(allow_blank=True)
    permission_type = serializers.CharField()
    access_type     = serializers.CharField()
    is_inherited    = serializers.BooleanField()


class ADUserSerializer(serializers.Serializer):
    """
    Active Directory User serializer
    User objelerini JSON formatına dönüştürür, ilişkileri ve ek özellikleri içerir
    """
    uid                     = serializers.CharField(read_only=True)
    distinguished_name      = serializers.CharField()
    object_sid              = serializers.CharField()
    service_principal_name  = serializers.CharField(allow_blank=True)
    nt_security_descriptor  = serializers.CharField(allow_blank=True)
    when_created            = serializers.CharField()
    object_type             = serializers.CharField(default="User")
    permissions             = serializers.SerializerMethodField()
    granted_permissions     = ACLPermissionSerializer(many=True, read_only=True)
    groups                  = serializers.SerializerMethodField()
    history                 = serializers.SerializerMethodField()
    
    # Additional properties for frontend
    name                = serializers.CharField(allow_blank=True, allow_null=True)
    email               = serializers.CharField(allow_blank=True, allow_null=True)
    department          = serializers.CharField(allow_blank=True, allow_null=True)
    title               = serializers.CharField(allow_blank=True, allow_null=True)
    sam_account_name    = serializers.CharField(allow_blank=True, allow_null=True)
    enabled             = serializers.BooleanField(allow_null=True)
    last_logon          = serializers.CharField(allow_blank=True, allow_null=True)
    pwd_last_set        = serializers.CharField(allow_blank=True, allow_null=True)
    locked_out          = serializers.BooleanField(allow_null=True)
    pwd_never_expires   = serializers.BooleanField(allow_null=True)
    smart_card_required = serializers.BooleanField(allow_null=True)
    
    def get_groups(self, obj):
        """Get user's group memberships using Neomodel OGM"""
        try:
            groups = obj.member_of.all()
            return [{
                'uid'               : getattr(group, 'uid', ''),
                'distinguished_name': getattr(group, 'distinguished_name', ''),
                'name'              : getattr(group, 'distinguished_name', '').split(',')[0].replace('CN=', '') if getattr(group, 'distinguished_name', '') else '',
                'group_type'        : getattr(group, 'group_type', 'Security Group'),
                'description'       : getattr(group, 'description', '')
            } for group in groups]
        except Exception as e:
            return []
    
    def get_history(self, obj):
        """Get user's change history using Neomodel OGM"""
        try:
            history_events = obj.has_history.all()
            return [{
                'title'         : getattr(event, 'title', ''),
                'description'   : getattr(event, 'description', ''),
                'date'          : getattr(event, 'date', ''),
                'type'          : getattr(event, 'type', ''),
                'user'          : getattr(event, 'user', '')
            } for event in history_events]
        except Exception as e:
            return []
    
    def get_permissions(self, obj):
        """Get user's ACL permissions using Neomodel OGM"""
        try:
            permissions = obj.has_permissions.all()
            return [{
                'trustee_sid'       : getattr(perm, 'trustee_sid', ''),
                'trustee_name'      : getattr(perm, 'trustee_name', ''),
                'trustee_type'      : getattr(perm, 'trustee_type', ''),
                'permission_type'   : getattr(perm, 'permission_type', ''),
                'access_type'       : getattr(perm, 'access_type', ''),
                'is_inherited'      : getattr(perm, 'is_inherited', False)
            } for perm in permissions]
        except Exception as e:
            return []


class ADComputerSerializer(serializers.Serializer):
    """
    Serializer for Active Directory Computer objects
    """
    uid                         = serializers.CharField(read_only=True)
    distinguished_name          = serializers.CharField()
    object_sid                  = serializers.CharField()
    operating_system            = serializers.CharField(allow_blank=True)
    nt_security_descriptor      = serializers.CharField(allow_blank=True)
    when_created                = serializers.CharField()
    object_type                 = serializers.CharField(default="Computer")
    permissions                 = serializers.SerializerMethodField()
    granted_permissions         = ACLPermissionSerializer(many=True, read_only=True)
    users                       = serializers.SerializerMethodField()
    history                     = serializers.SerializerMethodField()
    
    # Additional properties for frontend
    name            = serializers.CharField(allow_blank=True, allow_null=True)
    enabled         = serializers.BooleanField(allow_null=True)
    last_logon      = serializers.CharField(allow_blank=True, allow_null=True)
    pwd_last_set    = serializers.CharField(allow_blank=True, allow_null=True)
    os_version      = serializers.CharField(allow_blank=True, allow_null=True)
    service_pack    = serializers.CharField(allow_blank=True, allow_null=True)
    ip_address      = serializers.CharField(allow_blank=True, allow_null=True)
    mac_address     = serializers.CharField(allow_blank=True, allow_null=True)
    dns_name        = serializers.CharField(allow_blank=True, allow_null=True)
    domain          = serializers.CharField(allow_blank=True, allow_null=True)
    
    def get_users(self, obj):
        """Get users logged into this computer using Neomodel OGM"""
        try:
            users = obj.logged_users.all()
            return [{
                'uid'                   : getattr(user, 'uid', ''),
                'distinguished_name'    : getattr(user, 'distinguished_name', ''),
                'name'                  : getattr(user, 'distinguished_name', '').split(',')[0].replace('CN=', '') if getattr(user, 'distinguished_name', '') else '',
                'session_status'        : 'Active Session'
            } for user in users]
        except Exception as e:
            return []
    
    def get_permissions(self, obj):
        """Get computer's ACL permissions using Neomodel OGM"""
        try:
            permissions = obj.has_permissions.all()
            return [{
                'trustee_sid'       : getattr(perm, 'trustee_sid', ''),
                'trustee_name'      : getattr(perm, 'trustee_name', ''),
                'trustee_type'      : getattr(perm, 'trustee_type', ''),
                'permission_type'   : getattr(perm, 'permission_type', ''),
                'access_type'       : getattr(perm, 'access_type', ''),
                'is_inherited'      : getattr(perm, 'is_inherited', False)
            } for perm in permissions]
        except Exception as e:
            return []
    
    def get_history(self, obj):
        """Get computer's change history using Neomodel OGM"""
        try:
            history_events = obj.has_history.all()
            return [{
                'title'         : getattr(event, 'title', ''),
                'description'   : getattr(event, 'description', ''),
                'date'          : getattr(event, 'date', ''),
                'type'          : getattr(event, 'type', ''),
                'user'          : getattr(event, 'user', '')
            } for event in history_events]
        except Exception as e:
            return []
    


class ADGroupSerializer(serializers.Serializer):
    """
    Serializer for Active Directory Group objects
    """
    uid                     = serializers.CharField(read_only=True)
    distinguished_name      = serializers.CharField()
    object_sid              = serializers.CharField()
    description             = serializers.CharField(allow_blank=True)
    nt_security_descriptor  = serializers.CharField(allow_blank=True)
    when_created            = serializers.CharField()
    object_type             = serializers.CharField(default="Group")
    permissions             = serializers.SerializerMethodField()
    granted_permissions     = ACLPermissionSerializer(many=True, read_only=True)
    members                 = serializers.SerializerMethodField()
    history                 = serializers.SerializerMethodField()
    
    # Additional properties for frontend
    name                = serializers.CharField(allow_blank=True, allow_null=True)
    enabled             = serializers.BooleanField(allow_null=True)
    group_type          = serializers.CharField(allow_blank=True, allow_null=True)
    scope               = serializers.CharField(allow_blank=True, allow_null=True)
    member_count        = serializers.IntegerField(allow_null=True)
    nested_group_count  = serializers.IntegerField(allow_null=True)
    direct_member_count = serializers.IntegerField(allow_null=True)
    security_enabled    = serializers.BooleanField(allow_null=True)
    when_changed        = serializers.DateTimeField(allow_null=True)
    managed_by          = serializers.CharField(allow_blank=True, allow_null=True)
    
    def get_members(self, obj):
        """Get group members using Neomodel OGM"""
        try:
            members = obj.members.all()
            return [{
                'uid'               : getattr(member, 'uid', ''),
                'distinguished_name': getattr(member, 'distinguished_name', ''),
                'name'              : getattr(member, 'distinguished_name', '').split(',')[0].replace('CN=', '') if getattr(member, 'distinguished_name', '') else '',
                'object_type'       : getattr(member, 'object_type', '')
            } for member in members]
        except Exception as e:
            return []
    
    def get_permissions(self, obj):
        """Get group's ACL permissions using Neomodel OGM"""
        try:
            permissions = obj.has_permissions.all()
            return [{
                'trustee_sid'       : getattr(perm, 'trustee_sid', ''),
                'trustee_name'      : getattr(perm, 'trustee_name', ''),
                'trustee_type'      : getattr(perm, 'trustee_type', ''),
                'permission_type'   : getattr(perm, 'permission_type', ''),
                'access_type'       : getattr(perm, 'access_type', ''),
                'is_inherited'      : getattr(perm, 'is_inherited', False)
            } for perm in permissions]
        except Exception as e:
            return []
    
    def get_history(self, obj):
        """Get group's change history using Neomodel OGM"""
        try:
            history_events = obj.has_history.all()
            return [{
                'title'         : getattr(event, 'title', ''),
                'description'   : getattr(event, 'description', ''),
                'date'          : getattr(event, 'date', ''),
                'type'          : getattr(event, 'type', ''),
                'user'          : getattr(event, 'user', '')
            } for event in history_events]
        except Exception as e:
            return []
    


class DashboardStatsSerializer(serializers.Serializer):
    """
    Serializer for dashboard statistics
    """
    user_count          = serializers.IntegerField()
    computer_count      = serializers.IntegerField()
    group_count         = serializers.IntegerField()
    total_objects       = serializers.IntegerField()
    total_permissions   = serializers.IntegerField()
