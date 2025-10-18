using System;
using System.Collections.Generic;

namespace ADScanner.Models
{
    /// <summary>
    /// Active Directory objeleri için temel sınıf
    /// </summary>
    public abstract class ADObject
    {
        public string   DistinguishedName       { get; set; } = string.Empty;
        public string   ObjectSid               { get; set; } = string.Empty;
        public byte[]?  NTSecurityDescriptor    { get; set; }
        public DateTime WhenCreated             { get; set; }
        public string   ObjectType              { get; set; } = string.Empty;
        
        /// <summary>
        /// Bu objenin sahip olduğu ACL yetkileri
        /// </summary>
        public List<ACLPermission> Permissions { get; set; } = new List<ACLPermission>();
        
        /// <summary>
        /// Bu objeye sahip olan diğer objelerin yetkileri
        /// </summary>
        public List<ACLPermission> GrantedPermissions { get; set; } = new List<ACLPermission>();
    }

    /// <summary>
    /// User objesi için özel sınıf
    /// </summary>
    public class ADUser : ADObject
    {
        public string ServicePrincipalName { get; set; } = string.Empty;
        
        public ADUser()
        {
            ObjectType = "User";
        }
    }

    /// <summary>
    /// Computer objesi için özel sınıf
    /// </summary>
    public class ADComputer : ADObject
    {
        public string OperatingSystem { get; set; } = string.Empty;
        
        public ADComputer()
        {
            ObjectType = "Computer";
        }
    }

    /// <summary>
    /// Group objesi için özel sınıf
    /// </summary>
    public class ADGroup : ADObject
    {
        public string Description { get; set; } = string.Empty;
        
        public ADGroup()
        {
            ObjectType = "Group";
        }
    }

    /// <summary>
    /// ACL yetki bilgilerini tutan sınıf
    /// </summary>
    public class ACLPermission
    {
        public string   TrusteeSid      { get; set; } = string.Empty;
        public string   TrusteeName     { get; set; } = string.Empty;
        public string   TrusteeType     { get; set; } = string.Empty;
        public string   PermissionType  { get; set; } = string.Empty; // GenericAll, WriteDacl, ForceChangePassword
        public bool     IsInherited     { get; set; }
        public string   AccessType      { get; set; } = string.Empty; // Allow, Deny
    }
}
