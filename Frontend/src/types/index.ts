/**
 * TypeScript type definitions for Active Directory objects
 */

export interface DashboardStats {
  user_count        : number;
  computer_count    : number;
  group_count       : number;
  total_objects     : number;
  total_permissions : number;
}

export interface ACLPermission {
  trustee_sid     : string;
  trustee_name    : string;
  trustee_type    : string;
  permission_type : string;
  access_type     : string;
  is_inherited    : boolean;
}

export interface ADUser {
  uid                     : string;
  distinguished_name      : string;
  object_sid              : string;
  service_principal_name  : string;
  when_created            : string;
  object_type             : string;
  permissions             : ACLPermission[];
  granted_permissions     : ACLPermission[];
  groups?                 : ADGroup[];
  // Additional user properties
  name?                   : string;
  email?                  : string;
  department?             : string;
  title?                  : string;
  sam_account_name?       : string;
  enabled?                : boolean;
  last_logon?             : string;
  pwd_last_set?           : string;
  locked_out?             : boolean;
  pwd_never_expires?      : boolean;
  smart_card_required?    : boolean;
}

export interface ADComputer {
  uid                   : string;
  distinguished_name    : string;
  object_sid            : string;
  operating_system      : string;
  when_created          : string;
  object_type           : string;
  permissions           : ACLPermission[];
  granted_permissions   : ACLPermission[];
  // Additional computer properties
  name?                 : string;
  enabled?              : boolean;
  os_version?           : string;
  service_pack?         : string;
  ip_address?           : string;
  mac_address?          : string;
  dns_name?             : string;
  domain?               : string;
  last_logon?           : string;
  pwd_last_set?         : string;
}

export interface ADGroup {
  uid                   : string;
  distinguished_name    : string;
  object_sid            : string;
  description           : string;
  when_created          : string;
  object_type           : string;
  permissions           : ACLPermission[];
  granted_permissions   : ACLPermission[];
  // Additional group properties
  name?                 : string;
  enabled?              : boolean;
  group_type?           : string;
  scope?                : string;
  member_count?         : number;
  nested_group_count?   : number;
  direct_member_count?  : number;
  security_enabled?     : boolean;
  when_changed?         : string;
  managed_by?           : string;
}

export interface ApiResponse<T> {
  count   : number;
  next    : string | null;
  previous: string | null;
  results : T[];
}

export interface PaginationParams {
  page?     : number;
  page_size?: number;
}
