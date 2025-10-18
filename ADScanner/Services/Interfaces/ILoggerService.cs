using Microsoft.Extensions.Logging;

namespace ADScanner.Services.Interfaces
{
    /// <summary>
    /// Logger service interface for better abstraction
    /// </summary>
    public interface ILoggerService<T>
    {
        void LogInformation (               string message, params object[] args);
        void LogWarning     (               string message, params object[] args);
        void LogError       (               string message, params object[] args);
        void LogDebug       (               string message, params object[] args);
        void LogWarning     (Exception ex,  string message, params object[] args);
        void LogError       (Exception ex,  string message, params object[] args);
    }
}
