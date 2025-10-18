using ADScanner.Services.Interfaces;

namespace ADScanner.Services.Factories
{
    /// <summary>
    /// Service factory interface for creating services
    /// </summary>
    public interface IServiceFactory
    {
        IActiveDirectoryService CreateActiveDirectoryService();
        INeo4jService           CreateNeo4jService();
        IACLAnalysisService     CreateACLAnalysisService();
        IScannerService         CreateScannerService();
    }
}
