using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using ADScanner.Models;
using ADScanner.Services.Interfaces;

namespace ADScanner.Services.Factories
{
    /// <summary>
    /// Service factory implementation
    /// </summary>
    public class ServiceFactory : IServiceFactory
    {
        private readonly IServiceProvider _serviceProvider;

        public ServiceFactory(IServiceProvider serviceProvider)
        {
            _serviceProvider = serviceProvider ?? throw new ArgumentNullException(nameof(serviceProvider));
        }

        public IActiveDirectoryService CreateActiveDirectoryService()
        {
            return _serviceProvider.GetRequiredService<IActiveDirectoryService>();
        }

        public INeo4jService CreateNeo4jService()
        {
            return _serviceProvider.GetRequiredService<INeo4jService>();
        }

        public IACLAnalysisService CreateACLAnalysisService()
        {
            return _serviceProvider.GetRequiredService<IACLAnalysisService>();
        }

        public IScannerService CreateScannerService()
        {
            return _serviceProvider.GetRequiredService<IScannerService>();
        }
    }
}
