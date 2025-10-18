using System.Collections.Generic;
using ADScanner.Models;

namespace ADScanner.Services.Interfaces
{
    /// <summary>
    /// Active Directory service interface
    /// </summary>
    public interface IActiveDirectoryService
    {
        List<ADUser>        ScanUsers();
        List<ADComputer>    ScanComputers();
        List<ADGroup>       ScanGroups();
    }
}
