using System;

namespace ADScanner.Models
{
    /// <summary>
    /// Uygulama yapılandırma sınıfları
    /// </summary>
    public class AppConfiguration
    {
        public ActiveDirectoryConfig    ActiveDirectory { get; set; } = new();
        public Neo4jConfig              Neo4j           { get; set; } = new();
        public ScannerConfig            Scanner         { get; set; } = new();
    }

    public class ActiveDirectoryConfig
    {
        public string   Server      { get; set; } = string.Empty;
        public int      Port        { get; set; } = 389;
        public bool     UseSSL      { get; set; } = false;
        public string   Username    { get; set; } = string.Empty;
        public string   Password    { get; set; } = string.Empty;
        public string   BaseDN      { get; set; } = string.Empty;
    }

    public class Neo4jConfig
    {
        public string Uri       { get; set; } = string.Empty;
        public string Username  { get; set; } = string.Empty;
        public string Password  { get; set; } = string.Empty;
        public string Database  { get; set; } = string.Empty;
    }

    public class ScannerConfig
    {
        public int BatchSize        { get; set; } = 100;
        public int MaxRetries       { get; set; } = 3;
        public int TimeoutSeconds   { get; set; } = 30;
    }
}
