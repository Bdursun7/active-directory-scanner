"""
Django management command to create realistic Active Directory data with proper relationships
"""
from django.core.management.base import BaseCommand
from api.models import ADUser, ADComputer, ADGroup, ACLPermission
from datetime import datetime, timedelta
import random
from neomodel import db
from django.conf import settings


class Command(BaseCommand):
    help = 'Create realistic Active Directory data with proper relationships'

    def add_arguments(self, parser):
        parser.add_argument(
            '--users',
            type=int,
            default=5,
            help='Number of users to create (default: 5)'
        )
        parser.add_argument(
            '--computers',
            type=int,
            default=5,
            help='Number of computers to create (default: 5)'
        )
        parser.add_argument(
            '--groups',
            type=int,
            default=5,
            help='Number of groups to create (default: 5)'
        )

    def handle(self, *args, **options):
        self.stdout.write('Creating realistic Active Directory data...')
        
        # Set Neo4j connection
        db.set_connection(settings.DATABASE_URL)
        
        # Clear existing data
        self.stdout.write('Clearing existing data...')
        db.cypher_query("MATCH (n) DETACH DELETE n")
        
        # Create users
        self.stdout.write(f'Creating {options["users"]} users...')
        users = self.create_users(options['users'])
        
        # Create computers
        self.stdout.write(f'Creating {options["computers"]} computers...')
        computers = self.create_computers(options['computers'])
        
        # Create groups
        self.stdout.write(f'Creating {options["groups"]} groups...')
        groups = self.create_groups(options['groups'])
        
        # Create realistic relationships
        self.stdout.write('Creating user-group memberships...')
        self.create_user_group_relationships(users, groups)
        
        self.stdout.write('Creating computer-user relationships...')
        self.create_computer_user_relationships(computers, users)
        
        self.stdout.write('Creating ACL permissions...')
        self.create_permissions(users, computers, groups)
        
        self.stdout.write('Creating history events...')
        self.create_history_events(users, computers, groups)
        
        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully created {len(users)} users, '
                f'{len(computers)} computers, and {len(groups)} groups with realistic relationships'
            )
        )

    def create_users(self, count):
        """Create realistic users with proper names and additional properties"""
        users = []
        
        # Specific users as requested
        specific_users = [
            {"first_name": "John", "last_name": "Doe", "username": "john.doe", "groups": ["IT_Admins", "Developers"]},
            {"first_name": "Jane", "last_name": "Smith", "username": "jane.smith", "groups": ["Sales_Team"]},
            {"first_name": "Mike", "last_name": "Wilson", "username": "mike.wilson", "groups": ["HR_Team"]},
            {"first_name": "Sarah", "last_name": "Jones", "username": "sarah.jones", "groups": ["Finance_Team"]},
            {"first_name": "David", "last_name": "Brown", "username": "david.brown", "groups": ["Developers"]}
        ]
        
        # Create specific users first
        for i, user_data in enumerate(specific_users):
            user = ADUser(
                uid=f"user_{i:03d}",
                distinguished_name=f"CN={user_data['first_name']} {user_data['last_name']},OU=Users,DC=example,DC=com",
                object_sid=f"S-1-5-21-1234567890-1234567890-1234567890-{1000+i}",
                service_principal_name=f"{user_data['username']}@example.com",
                nt_security_descriptor=f"O:S-1-5-21-1234567890-1234567890-1234567890-{1000+i}G:D:AI(A;ID;FA;;;WD)(A;ID;FA;;;BA)(A;ID;0x1301bf;;;AU)(A;ID;0x1301bf;;;ED)",
                when_created=datetime.now() - timedelta(days=random.randint(1, 365))
            ).save()
            
            # Add additional properties via Cypher query
            db.cypher_query("""
                MATCH (u:ADUser {uid: $uid})
                SET u.name = $name,
                    u.email = $email,
                    u.department = $department,
                    u.title = $title,
                    u.sam_account_name = $sam_account_name,
                    u.enabled = $enabled,
                    u.last_logon = $last_logon,
                    u.pwd_last_set = $pwd_last_set,
                    u.locked_out = $locked_out,
                    u.pwd_never_expires = $pwd_never_expires,
                    u.smart_card_required = $smart_card_required
            """, {
                "uid": user.uid,
                "name": f"{user_data['first_name']} {user_data['last_name']}",
                "email": f"{user_data['username']}@example.com",
                "department": random.choice(["IT", "Sales", "HR", "Finance", "Development"]),
                "title": random.choice(["Manager", "Developer", "Analyst", "Specialist", "Director"]),
                "sam_account_name": user_data['username'],
                "enabled": random.choice([True, True, True, False]),  # 75% enabled, 25% disabled
                "last_logon": (datetime.now() - timedelta(days=random.randint(1, 30))).isoformat(),
                "pwd_last_set": (datetime.now() - timedelta(days=random.randint(1, 90))).isoformat(),
                "locked_out": False,
                "pwd_never_expires": False,
                "smart_card_required": False
            })
            
            users.append(user)
        
        # Create additional random users if count > 5
        if count > 5:
            first_names = ["Alex", "Maria", "Steve", "Anna", "Paul", "Lisa", "Mark", "Ryan", "Kate", "Tom"]
            last_names = ["Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson"]
            
            for i in range(5, count):
                first_name = random.choice(first_names)
                last_name = random.choice(last_names)
                username = f"{first_name.lower()}.{last_name.lower()}"
                
                user = ADUser(
                    uid=f"user_{i:03d}",
                    distinguished_name=f"CN={first_name} {last_name},OU=Users,DC=example,DC=com",
                    object_sid=f"S-1-5-21-1234567890-1234567890-1234567890-{1000+i}",
                    service_principal_name=f"{username}@example.com",
                    nt_security_descriptor=f"O:S-1-5-21-1234567890-1234567890-1234567890-{1000+i}G:D:AI(A;ID;FA;;;WD)(A;ID;FA;;;BA)(A;ID;0x1301bf;;;AU)(A;ID;0x1301bf;;;ED)",
                    when_created=datetime.now() - timedelta(days=random.randint(1, 365))
                ).save()
                
                # Add additional properties
                db.cypher_query("""
                    MATCH (u:ADUser {uid: $uid})
                    SET u.name = $name,
                        u.email = $email,
                        u.department = $department,
                        u.title = $title,
                        u.sam_account_name = $sam_account_name,
                        u.enabled = $enabled,
                        u.last_logon = $last_logon,
                        u.pwd_last_set = $pwd_last_set,
                        u.locked_out = $locked_out,
                        u.pwd_never_expires = $pwd_never_expires,
                        u.smart_card_required = $smart_card_required
                """, {
                    "uid": user.uid,
                    "name": f"{first_name} {last_name}",
                    "email": f"{username}@example.com",
                    "department": random.choice(["IT", "Sales", "HR", "Finance", "Development"]),
                    "title": random.choice(["Manager", "Developer", "Analyst", "Specialist", "Director"]),
                    "sam_account_name": username,
                    "enabled": random.choice([True, True, True, False]),  # 75% enabled, 25% disabled
                    "last_logon": (datetime.now() - timedelta(days=random.randint(1, 30))).isoformat(),
                    "pwd_last_set": (datetime.now() - timedelta(days=random.randint(1, 90))).isoformat(),
                    "locked_out": False,
                    "pwd_never_expires": False,
                    "smart_card_required": False
                })
                
                users.append(user)
        
        return users

    def create_computers(self, count):
        """Create realistic computers with additional properties"""
        computers = []
        
        # Specific computers as requested
        specific_computers = [
            "TEST-PC-01", "TEST-PC-02", "TEST-PC-03", "TEST-LAPTOP-01", "TEST-LAPTOP-02"
        ]
        
        # Create specific computers first
        for i, computer_name in enumerate(specific_computers):
            computer = ADComputer(
                uid=f"computer_{i:03d}",
                distinguished_name=f"CN={computer_name},OU=Computers,DC=example,DC=com",
                object_sid=f"S-1-5-21-1234567890-1234567890-1234567890-{2000+i}",
                operating_system=random.choice(["Windows 10 Enterprise", "Windows 11 Pro", "Windows Server 2019", "Windows Server 2022"]),
                nt_security_descriptor=f"O:S-1-5-21-1234567890-1234567890-1234567890-{2000+i}G:D:AI(A;ID;FA;;;WD)(A;ID;FA;;;BA)(A;ID;0x1301bf;;;AU)(A;ID;0x1301bf;;;ED)",
                when_created=datetime.now() - timedelta(days=random.randint(1, 365))
            ).save()
            
            # Add additional properties via Cypher query
            db.cypher_query("""
                MATCH (c:ADComputer {uid: $uid})
                SET c.name = $name,
                    c.enabled = $enabled,
                    c.last_logon = $last_logon,
                    c.pwd_last_set = $pwd_last_set,
                    c.os_version = $os_version,
                    c.service_pack = $service_pack,
                    c.ip_address = $ip_address,
                    c.mac_address = $mac_address,
                    c.dns_name = $dns_name,
                    c.domain = $domain
            """, {
                "uid": computer.uid,
                "name": computer_name,
                "enabled": random.choice([True, True, True, False]),  # 75% enabled, 25% disabled
                "last_logon": (datetime.now() - timedelta(days=random.randint(1, 30))).isoformat(),
                "pwd_last_set": (datetime.now() - timedelta(days=random.randint(1, 90))).isoformat(),
                "os_version": f"10.0.{random.randint(19040, 19045)}",
                "service_pack": "Service Pack 1",
                "ip_address": f"192.168.1.{100+i}",
                "mac_address": f"00:1B:44:11:3A:{i:02X}",
                "dns_name": f"{computer_name}.example.com",
                "domain": "example.com"
            })
            
            computers.append(computer)
        
        # Create additional random computers if count > 5
        if count > 5:
            os_list = ["Windows 10 Enterprise", "Windows 11 Pro", "Windows Server 2019", "Windows Server 2022"]
            computer_names = ["WS-", "SRV-", "LAPTOP-", "DESKTOP-", "VM-"]
            
            for i in range(5, count):
                computer_type = random.choice(computer_names)
                computer_name = f"{computer_type}{i:03d}"
                
                computer = ADComputer(
                    uid=f"computer_{i:03d}",
                    distinguished_name=f"CN={computer_name},OU=Computers,DC=example,DC=com",
                    object_sid=f"S-1-5-21-1234567890-1234567890-1234567890-{2000+i}",
                    operating_system=random.choice(os_list),
                    nt_security_descriptor=f"O:S-1-5-21-1234567890-1234567890-1234567890-{2000+i}G:D:AI(A;ID;FA;;;WD)(A;ID;FA;;;BA)(A;ID;0x1301bf;;;AU)(A;ID;0x1301bf;;;ED)",
                    when_created=datetime.now() - timedelta(days=random.randint(1, 365))
                ).save()
                
                # Add additional properties
                db.cypher_query("""
                    MATCH (c:ADComputer {uid: $uid})
                    SET c.name = $name,
                        c.enabled = $enabled,
                        c.last_logon = $last_logon,
                        c.pwd_last_set = $pwd_last_set,
                        c.os_version = $os_version,
                        c.service_pack = $service_pack,
                        c.ip_address = $ip_address,
                        c.mac_address = $mac_address,
                        c.dns_name = $dns_name,
                        c.domain = $domain
                """, {
                    "uid": computer.uid,
                    "name": computer_name,
                    "enabled": random.choice([True, True, True, False]),  # 75% enabled, 25% disabled
                    "last_logon": (datetime.now() - timedelta(days=random.randint(1, 30))).isoformat(),
                    "pwd_last_set": (datetime.now() - timedelta(days=random.randint(1, 90))).isoformat(),
                    "os_version": f"10.0.{random.randint(19040, 19045)}",
                    "service_pack": "Service Pack 1",
                    "ip_address": f"192.168.1.{100+i}",
                    "mac_address": f"00:1B:44:11:3A:{i:02X}",
                    "dns_name": f"{computer_name}.example.com",
                    "domain": "example.com"
                })
                
                computers.append(computer)
        
        return computers

    def create_groups(self, count):
        """Create realistic groups with proper names and additional properties"""
        groups = []
        
        # Specific groups as requested
        specific_groups = [
            {"name": "IT_Admins", "description": "IT Administrators Group", "group_type": "Security", "scope": "Global"},
            {"name": "Developers", "description": "Software Developers Group", "group_type": "Security", "scope": "Global"},
            {"name": "Sales_Team", "description": "Sales Team Group", "group_type": "Security", "scope": "Global"},
            {"name": "HR_Team", "description": "Human Resources Team", "group_type": "Security", "scope": "Global"},
            {"name": "Finance_Team", "description": "Finance Team Group", "group_type": "Security", "scope": "Global"}
        ]
        
        # Create specific groups first
        for i, group_data in enumerate(specific_groups):
            group = ADGroup(
                uid=f"group_{i:03d}",
                distinguished_name=f"CN={group_data['name']},OU=Groups,DC=example,DC=com",
                object_sid=f"S-1-5-21-1234567890-1234567890-1234567890-{3000+i}",
                description=group_data['description'],
                nt_security_descriptor=f"O:S-1-5-21-1234567890-1234567890-1234567890-{3000+i}G:D:AI(A;ID;FA;;;WD)(A;ID;FA;;;BA)(A;ID;0x1301bf;;;AU)(A;ID;0x1301bf;;;ED)",
                when_created=datetime.now() - timedelta(days=random.randint(1, 365))
            ).save()
            
            # Add additional properties via Cypher query
            db.cypher_query("""
                MATCH (g:ADGroup {uid: $uid})
                SET g.name = $name,
                    g.enabled = $enabled,
                    g.group_type = $group_type,
                    g.scope = $scope,
                    g.member_count = $member_count,
                    g.nested_group_count = $nested_group_count,
                    g.direct_member_count = $direct_member_count,
                    g.security_enabled = $security_enabled,
                    g.when_changed = $when_changed,
                    g.managed_by = $managed_by
            """, {
                "uid": group.uid,
                "name": group_data['name'],
                "enabled": random.choice([True, True, True, False]),  # 75% enabled, 25% disabled
                "group_type": group_data['group_type'],
                "scope": group_data['scope'],
                "member_count": random.randint(5, 50),
                "nested_group_count": random.randint(0, 5),
                "direct_member_count": random.randint(3, 20),
                "security_enabled": True,
                "when_changed": (datetime.now() - timedelta(days=random.randint(1, 30))).isoformat(),
                "managed_by": f"CN=Admin,OU=Users,DC=example,DC=com"
            })
            
            groups.append(group)
        
        # Create additional random groups if count > 5
        if count > 5:
            group_names = [
                "Domain Users", "Domain Admins", "Marketing Team", "Executives", "Security Team", 
                "Help Desk", "Project Managers", "Database Admins", "Network Admins"
            ]
            group_types = ["Security", "Distribution", "Universal"]
            
            for i in range(5, count):
                if i-5 < len(group_names):
                    group_name = group_names[i-5]
                else:
                    group_name = f"Custom Group {i}"
                
                group = ADGroup(
                    uid=f"group_{i:03d}",
                    distinguished_name=f"CN={group_name},OU=Groups,DC=example,DC=com",
                    object_sid=f"S-1-5-21-1234567890-1234567890-1234567890-{3000+i}",
                    description=f"{group_name} - {random.choice(group_types)} Group",
                    nt_security_descriptor=f"O:S-1-5-21-1234567890-1234567890-1234567890-{3000+i}G:D:AI(A;ID;FA;;;WD)(A;ID;FA;;;BA)(A;ID;0x1301bf;;;AU)(A;ID;0x1301bf;;;ED)",
                    when_created=datetime.now() - timedelta(days=random.randint(1, 365))
                ).save()
                
                # Add additional properties
                db.cypher_query("""
                    MATCH (g:ADGroup {uid: $uid})
                    SET g.name = $name,
                        g.enabled = $enabled,
                        g.group_type = $group_type,
                        g.scope = $scope,
                        g.member_count = $member_count,
                        g.nested_group_count = $nested_group_count,
                        g.direct_member_count = $direct_member_count,
                        g.security_enabled = $security_enabled,
                        g.when_changed = $when_changed,
                        g.managed_by = $managed_by
                """, {
                    "uid": group.uid,
                    "name": group_name,
                    "enabled": random.choice([True, True, True, False]),  # 75% enabled, 25% disabled
                    "group_type": random.choice(group_types),
                    "scope": random.choice(["Global", "Domain Local", "Universal"]),
                    "member_count": random.randint(5, 50),
                    "nested_group_count": random.randint(0, 5),
                    "direct_member_count": random.randint(3, 20),
                    "security_enabled": True,
                    "when_changed": (datetime.now() - timedelta(days=random.randint(1, 30))).isoformat(),
                    "managed_by": f"CN=Admin,OU=Users,DC=example,DC=com"
                })
                
                groups.append(group)
        
        return groups

    def create_user_group_relationships(self, users, groups):
        """Create realistic user-group memberships based on specific requirements"""
        # Specific user-group relationships as requested
        user_group_mappings = {
            "john.doe": ["IT_Admins", "Developers"],
            "jane.smith": ["Sales_Team"],
            "mike.wilson": ["HR_Team"],
            "sarah.jones": ["Finance_Team"],
            "david.brown": ["Developers"]
        }
        
        # Create relationships for specific users using Cypher
        for user in users[:5]:  # First 5 users are our specific users
            username = user.service_principal_name.split('@')[0] if user.service_principal_name else f"user_{user.uid}"
            
            if username in user_group_mappings:
                for group_name in user_group_mappings[username]:
                    # Find the group by name
                    for group in groups:
                        if group.distinguished_name.split(',')[0].replace('CN=', '') == group_name:
                            # Create relationship using Cypher
                            query = """
                            MATCH (u:ADUser {distinguished_name: $user_dn}), (g:ADGroup {distinguished_name: $group_dn})
                            CREATE (u)-[:MEMBER_OF]->(g)
                            """
                            db.cypher_query(query, {
                                "user_dn": user.distinguished_name,
                                "group_dn": group.distinguished_name
                            })
                            break
        
        # Create relationships for additional users (if any) using Cypher
        for user in users[5:]:
            # Add to random groups
            num_groups = random.randint(1, 3)
            selected_groups = random.sample(groups, min(num_groups, len(groups)))
            for group in selected_groups:
                # Create relationship using Cypher
                query = """
                MATCH (u:ADUser {distinguished_name: $user_dn}), (g:ADGroup {distinguished_name: $group_dn})
                CREATE (u)-[:MEMBER_OF]->(g)
                """
                db.cypher_query(query, {
                    "user_dn": user.distinguished_name,
                    "group_dn": group.distinguished_name
                })
    
    def create_computer_user_relationships(self, computers, users):
        """Create computer-user relationships based on specific requirements"""
        # Specific user-computer relationships as requested
        user_computer_mappings = {
            "john.doe": "TEST-PC-01",
            "jane.smith": "TEST-PC-02",
            "mike.wilson": "TEST-PC-03",
            "sarah.jones": "TEST-LAPTOP-01",
            "david.brown": "TEST-LAPTOP-02"
        }
        
        # Create relationships for specific users and computers using Cypher
        for user in users[:5]:  # First 5 users are our specific users
            username = user.service_principal_name.split('@')[0] if user.service_principal_name else f"user_{user.uid}"
            
            if username in user_computer_mappings:
                computer_name = user_computer_mappings[username]
                # Find the computer by name
                for computer in computers:
                    if computer.distinguished_name.split(',')[0].replace('CN=', '') == computer_name:
                        # Create relationship using Cypher
                        query = """
                        MATCH (c:ADComputer {distinguished_name: $computer_dn}), (u:ADUser {distinguished_name: $user_dn})
                        CREATE (c)-[:LOGGED_INTO]->(u)
                        """
                        db.cypher_query(query, {
                            "computer_dn": computer.distinguished_name,
                            "user_dn": user.distinguished_name
                        })
                        break
        
        # Create additional random relationships for remaining computers using Cypher
        for computer in computers[5:]:
            # Each computer has 1-3 logged users
            num_logged_users = random.randint(1, 3)
            logged_users = random.sample(users, min(num_logged_users, len(users)))
            
            # Create relationships using Cypher
            for user in logged_users:
                query = """
                MATCH (c:ADComputer {distinguished_name: $computer_dn}), (u:ADUser {distinguished_name: $user_dn})
                CREATE (c)-[:LOGGED_INTO]->(u)
                """
                db.cypher_query(query, {
                    "computer_dn": computer.distinguished_name,
                    "user_dn": user.distinguished_name
                })

    def create_permissions(self, users, computers, groups):
        """Create realistic ACL permissions"""
        all_objects = users + computers + groups
        permission_types = ["GenericAll", "WriteDacl", "ForceChangePassword", "ReadProperty", "WriteProperty"]
        access_types = ["Allow", "Deny"]
        
        # Create permissions for each object
        for obj in all_objects:
            # Create 2-3 permissions per object
            num_permissions = random.randint(2, 3)
            for _ in range(num_permissions):
                permission = ACLPermission(
                    trustee_sid=obj.object_sid,
                    trustee_name=obj.distinguished_name,
                    trustee_type=obj.object_type,
                    permission_type=random.choice(permission_types),
                    access_type=random.choice(access_types),
                    is_inherited=str(random.choice([True, False]))
                ).save()
                
                # Connect permission to the object based on type using Cypher only
                try:
                    if obj.object_type == "User":
                        # Create all relationships using Cypher
                        query = """
                        MATCH (u:ADUser {distinguished_name: $user_dn}), (p:ACLPermission {uid: $permission_uid})
                        CREATE (u)-[:USER_SOURCE]->(p)
                        CREATE (u)-[:USER_TARGET]->(p)
                        CREATE (u)-[:HAS_PERMISSION]->(p)
                        """
                        db.cypher_query(query, {
                            "user_dn": obj.distinguished_name,
                            "permission_uid": permission.uid
                        })
                    elif obj.object_type == "Computer":
                        # Create all relationships using Cypher
                        query = """
                        MATCH (c:ADComputer {distinguished_name: $computer_dn}), (p:ACLPermission {uid: $permission_uid})
                        CREATE (c)-[:COMPUTER_SOURCE]->(p)
                        CREATE (c)-[:COMPUTER_TARGET]->(p)
                        CREATE (c)-[:HAS_PERMISSION]->(p)
                        """
                        db.cypher_query(query, {
                            "computer_dn": obj.distinguished_name,
                            "permission_uid": permission.uid
                        })
                    elif obj.object_type == "Group":
                        # Create all relationships using Cypher
                        query = """
                        MATCH (g:ADGroup {distinguished_name: $group_dn}), (p:ACLPermission {uid: $permission_uid})
                        CREATE (g)-[:GROUP_SOURCE]->(p)
                        CREATE (g)-[:GROUP_TARGET]->(p)
                        CREATE (g)-[:HAS_PERMISSION]->(p)
                        """
                        db.cypher_query(query, {
                            "group_dn": obj.distinguished_name,
                            "permission_uid": permission.uid
                        })
                except Exception as e:
                    self.stdout.write(f'Warning: Could not connect permission: {e}')
    
    def create_history_events(self, users, computers, groups):
        """Create history events for all objects"""
        all_objects = users + computers + groups
        event_types = [
            "Account Created", "Password Changed", "Group Membership Added", 
            "Account Enabled", "Account Disabled", "Last Logon", "Account Modified",
            "Security Descriptor Changed", "Object Moved", "Attribute Modified"
        ]
        
        for obj in all_objects:
            # Create 3-5 history events per object
            num_events = random.randint(3, 5)
            for i in range(num_events):
                event_date = datetime.now() - timedelta(days=random.randint(1, 365))
                event_type = random.choice(event_types)
                
                # Add history via Cypher query - create separate history nodes
                db.cypher_query("""
                    MATCH (obj) WHERE obj.uid = $uid
                    CREATE (h:HistoryEvent {
                        title: $title,
                        description: $description,
                        date: $date,
                        type: $type,
                        user: $user
                    })
                    CREATE (obj)-[:HAS_HISTORY]->(h)
                """, {
                    "uid": obj.uid,
                    "title": event_type,
                    "description": f"{event_type} event occurred for {obj.distinguished_name}",
                    "date": event_date.isoformat(),
                    "type": "system",
                    "user": "System"
                })
