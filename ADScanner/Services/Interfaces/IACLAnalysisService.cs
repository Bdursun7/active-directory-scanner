using System.Collections.Generic;
using ADScanner.Models;

namespace ADScanner.Services.Interfaces
{
    /// <summary>
    /// ACL analysis service interface
    /// </summary>
    public interface IACLAnalysisService
    {
        List<ACLPermission> ExtractACLPermissions(byte[] ntSecurityDescriptor, string objectDistinguishedName);
    }
}
