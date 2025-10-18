using System.Collections.Generic;
using System.Threading.Tasks;
using ADScanner.Models;

namespace ADScanner.Services.Interfaces
{
    /// <summary>
    /// Neo4j service interface
    /// </summary>
    public interface INeo4jService
    {
        Task ConnectAsync();
        void Disconnect();
        Task ClearDatabaseAsync();
        Task SaveUsersAsync(List<ADUser> users);
        Task SaveComputersAsync(List<ADComputer> computers);
        Task SaveGroupsAsync(List<ADGroup> groups);
        Task SaveACLPermissionsAsync(List<ADObject> objects);
        Task<DatabaseStats> GetDatabaseStatsAsync();
    }
}
