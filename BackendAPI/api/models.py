"""
Neo4j models using Neomodel for Active Directory objects
Bu modül Active Directory objelerini Neo4j'de temsil eden Neomodel sınıflarını içerir
"""
from neomodel import (
    StructuredNode, 
    StringProperty, 
    DateTimeProperty, 
    RelationshipTo, 
    RelationshipFrom,
    UniqueIdProperty,
    IntegerProperty
)
from datetime import datetime


class ADUser(StructuredNode):
    """
    Active Directory User model
    User objelerini Neo4j'de temsil eder, temel AD özniteliklerini ve ilişkilerini içerir
    """
    uid                     = UniqueIdProperty()
    distinguished_name      = StringProperty(required=True, unique_index=True)
    object_sid              = StringProperty(required=True, unique_index=True)
    service_principal_name  = StringProperty()
    nt_security_descriptor  = StringProperty()
    when_created            = DateTimeProperty(default=datetime.now)
    object_type             = StringProperty(default="User")
    
    # Additional properties
    name                = StringProperty()
    email               = StringProperty()
    department          = StringProperty()
    title               = StringProperty()
    sam_account_name    = StringProperty()
    enabled             = StringProperty()
    last_logon          = StringProperty()
    pwd_last_set        = StringProperty()
    locked_out          = StringProperty()
    pwd_never_expires   = StringProperty()
    smart_card_required = StringProperty()
    
    # Relationships
    has_permissions     = RelationshipTo    ('ACLPermission',   'HAS_PERMISSION'    )
    granted_permissions = RelationshipFrom  ('ADObject',        'GRANTED_PERMISSION')
    member_of           = RelationshipTo    ('ADGroup',         'MEMBER_OF'         )
    logged_into         = RelationshipFrom  ('ADComputer',      'LOGGED_INTO'       )
    has_history         = RelationshipTo    ('HistoryEvent',    'HAS_HISTORY'       )


class ADComputer(StructuredNode):
    """
    Active Directory Computer model
    Computer objelerini Neo4j'de temsil eder, temel AD özniteliklerini ve ilişkilerini içerir
    """
    uid                     = UniqueIdProperty()
    distinguished_name      = StringProperty(required=True, unique_index=True)
    object_sid              = StringProperty(required=True, unique_index=True)
    operating_system        = StringProperty()
    nt_security_descriptor  = StringProperty()
    when_created            = DateTimeProperty(default=datetime.now)
    object_type             = StringProperty(default="Computer")
    
    # Additional properties
    name            = StringProperty()
    enabled         = StringProperty()
    last_logon      = StringProperty()
    pwd_last_set    = StringProperty()
    os_version      = StringProperty()
    service_pack    = StringProperty()
    ip_address      = StringProperty()
    mac_address     = StringProperty()
    dns_name        = StringProperty()
    domain          = StringProperty()
    
    # Relationships
    has_permissions     = RelationshipTo    ('ACLPermission',   'HAS_PERMISSION'    )
    granted_permissions = RelationshipFrom  ('ADObject',        'GRANTED_PERMISSION')
    logged_users        = RelationshipTo    ('ADUser',          'LOGGED_INTO'       )
    has_history         = RelationshipTo    ('HistoryEvent',    'HAS_HISTORY'       )


class ADGroup(StructuredNode):
    """
    Active Directory Group model
    Group objelerini Neo4j'de temsil eder, temel AD özniteliklerini ve ilişkilerini içerir
    """
    uid                     = UniqueIdProperty()
    distinguished_name      = StringProperty(required=True, unique_index=True)
    object_sid              = StringProperty(required=True, unique_index=True)
    description             = StringProperty()
    nt_security_descriptor  = StringProperty()
    when_created            = DateTimeProperty(default=datetime.now)
    object_type             = StringProperty(default="Group")
    
    # Additional properties
    name                = StringProperty()
    enabled             = StringProperty()
    group_type          = StringProperty()
    scope               = StringProperty()
    member_count        = IntegerProperty()
    nested_group_count  = IntegerProperty()
    direct_member_count = IntegerProperty()
    security_enabled    = StringProperty()
    when_changed        = StringProperty()
    managed_by          = StringProperty()
    
    # Relationships
    has_permissions     = RelationshipTo    ('ACLPermission',   'HAS_PERMISSION'    )
    granted_permissions = RelationshipFrom  ('ADObject',        'GRANTED_PERMISSION')
    members             = RelationshipFrom  ('ADUser',          'MEMBER_OF'         )
    has_history         = RelationshipTo    ('HistoryEvent',    'HAS_HISTORY'       )


class ADObject(StructuredNode):
    """
    Base Active Directory Object model for relationships
    Tüm AD objeleri için temel sınıf, ilişkiler için kullanılır
    """
    uid                 = UniqueIdProperty()
    distinguished_name  = StringProperty(required=True, unique_index=True)
    object_sid          = StringProperty(required=True, unique_index=True)
    object_type         = StringProperty(required=True)


class ACLPermission(StructuredNode):
    """
    ACL Permission model for tracking permissions
    GenericAll, WriteDacl, ForceChangePassword yetkilerini takip eder
    """
    uid             = UniqueIdProperty()
    trustee_sid     = StringProperty(required=True)
    trustee_name    = StringProperty()
    trustee_type    = StringProperty()
    permission_type = StringProperty(required=True)  # GenericAll, WriteDacl, ForceChangePassword
    access_type     = StringProperty(required=True)    # Allow, Deny
    is_inherited    = StringProperty(default="False")
    
    # Relationships - connect directly to specific object types
    user_source     = RelationshipTo('ADUser',      'HAS_PERMISSION')
    computer_source = RelationshipTo('ADComputer',  'HAS_PERMISSION')
    group_source    = RelationshipTo('ADGroup',     'HAS_PERMISSION')
    user_target     = RelationshipTo('ADUser',      'GRANTED_PERMISSION')
    computer_target = RelationshipTo('ADComputer',  'GRANTED_PERMISSION')
    group_target    = RelationshipTo('ADGroup',     'GRANTED_PERMISSION')


class HistoryEvent(StructuredNode):
    """
    History Event model for tracking changes
    AD objelerindeki değişiklikleri takip eder
    """
    uid         = UniqueIdProperty()
    title       = StringProperty(required=True)
    description = StringProperty()
    date        = StringProperty(required=True)
    type        = StringProperty(required=True)
    user        = StringProperty(required=True)