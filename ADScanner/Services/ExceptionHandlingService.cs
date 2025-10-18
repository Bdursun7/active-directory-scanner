using System;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;

namespace ADScanner.Services
{
    /// <summary>
    /// Exception handling utilities and retry mechanisms
    /// </summary>
    public static class ExceptionHandlingService
    {
        /// <summary>
        /// Retry mechanism with exponential backoff for void operations
        /// </summary>
        public static async Task RetryAsync(
            Func<Task>  operation,
            int         maxRetries      = 3,
            TimeSpan?   baseDelay       = null,
            ILogger     logger          = null,
            string      operationName   = "Operation")
        {
            baseDelay ??= TimeSpan.FromSeconds(1);
            var delay = baseDelay.Value;

            for (int attempt = 1; attempt <= maxRetries; attempt++)
            {
                try
                {
                    await operation();
                    return;
                }
                catch (Exception ex)
                {
                    logger?.LogWarning(ex, "{Operation} attempt {Attempt} failed: {Message}", 
                        operationName, attempt, ex.Message);

                    if (attempt == maxRetries)
                    {
                        logger?.LogError(ex, "{Operation} failed after {MaxRetries} attempts", 
                            operationName, maxRetries);
                        throw;
                    }

                    logger?.LogInformation("Retrying {Operation} in {Delay}ms...", 
                        operationName, delay.TotalMilliseconds);
                    
                    await Task.Delay(delay);
                    delay = TimeSpan.FromMilliseconds(delay.TotalMilliseconds * 2);
                }
            }
        }

        /// <summary>
        /// Retry mechanism with exponential backoff
        /// </summary>
        public static async Task<T> RetryAsync<T>(
            Func<Task<T>>   operation,
            int             maxRetries      = 3,
            TimeSpan?       baseDelay       = null,
            ILogger         logger          = null,
            string          operationName   = "Operation")
        {
            baseDelay ??= TimeSpan.FromSeconds(1);
            var delay = baseDelay.Value;

            for (int attempt = 1; attempt <= maxRetries; attempt++)
            {
                try
                {
                    return await operation();
                }
                catch (Exception ex) when (attempt < maxRetries)
                {
                    logger?.LogWarning(ex, "{Operation} attempt {Attempt} failed, retrying in {Delay}ms", 
                        operationName, attempt, delay.TotalMilliseconds);
                    
                    await Task.Delay(delay);
                    delay = TimeSpan.FromMilliseconds(delay.TotalMilliseconds * 2); // Exponential backoff
                }
                catch (Exception ex)
                {
                    logger?.LogError(ex, "{Operation} failed after {Attempts} attempts", 
                        operationName, maxRetries);
                    throw;
                }
            }

            throw new InvalidOperationException("Retry mechanism failed unexpectedly");
        }

        /// <summary>
        /// Execute operation with timeout
        /// </summary>
        public static async Task<T> WithTimeoutAsync<T>(
            Func<Task<T>>   operation,
            TimeSpan        timeout,
            ILogger         logger          = null,
            string          operationName   = "Operation")
        {
            using var cts = new CancellationTokenSource(timeout);
            
            try
            {
                return await operation();
            }
            catch (OperationCanceledException) when (cts.Token.IsCancellationRequested)
            {
                logger?.LogError("{Operation} timed out after {Timeout}ms", 
                    operationName, timeout.TotalMilliseconds);
                throw new TimeoutException($"Operation '{operationName}' timed out after {timeout.TotalMilliseconds}ms");
            }
        }

        /// <summary>
        /// Safe dispose with exception handling
        /// </summary>
        public static void SafeDispose(IDisposable disposable, ILogger logger = null, string resourceName = "Resource")
        {
            try
            {
                disposable?.Dispose();
                logger?.LogDebug("{Resource} disposed successfully", resourceName);
            }
            catch (Exception ex)
            {
                logger?.LogWarning(ex, "Error disposing {Resource}", resourceName);
            }
        }

        /// <summary>
        /// Execute operation with resource cleanup
        /// </summary>
        public static async Task<TResult> WithResourceCleanupAsync<TResource, TResult>(
            Func<TResource>                 resourceFactory,
            Func<TResource, Task<TResult>>  operation,
            Action<TResource>               cleanup,
            ILogger                         logger = null,
            string                          resourceName = "Resource")
        {
            TResource resource = default(TResource);
            try
            {
                resource = resourceFactory();
                return await operation(resource);
            }
            finally
            {
                if (resource != null)
                {
                    try
                    {
                        cleanup(resource);
                        logger?.LogDebug("{Resource} cleaned up successfully", resourceName);
                    }
                    catch (Exception ex)
                    {
                        logger?.LogWarning(ex, "Error cleaning up {Resource}", resourceName);
                    }
                }
            }
        }
    }

    /// <summary>
    /// Custom exceptions for better error handling
    /// </summary>
    public class ADScannerException : Exception
    {
        public ADScannerException(string message) : base(message) { }
        public ADScannerException(string message, Exception innerException) : base(message, innerException) { }
    }

    public class Neo4jConnectionException : ADScannerException
    {
        public Neo4jConnectionException(string message) : base(message) { }
        public Neo4jConnectionException(string message, Exception innerException) : base(message, innerException) { }
    }

    public class ActiveDirectoryException : ADScannerException
    {
        public ActiveDirectoryException(string message) : base(message) { }
        public ActiveDirectoryException(string message, Exception innerException) : base(message, innerException) { }
    }

    public class ScanTimeoutException : ADScannerException
    {
        public ScanTimeoutException(string message) : base(message) { }
        public ScanTimeoutException(string message, Exception innerException) : base(message, innerException) { }
    }
}
