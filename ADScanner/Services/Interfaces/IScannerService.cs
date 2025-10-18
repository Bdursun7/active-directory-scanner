using System.Threading.Tasks;
using ADScanner.Models;

namespace ADScanner.Services.Interfaces
{
    /// <summary>
    /// Scanner service interface for dependency injection
    /// </summary>
    public interface IScannerService
    {
        Task<ScanResult> ScanAsync(CommandLineOptions options);
    }
}
