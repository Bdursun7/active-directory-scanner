using CommandLine;

namespace ADScanner.Models
{
    /// <summary>
    /// Komut satırı argümanları için sınıf
    /// </summary>
    public class CommandLineOptions
    {
        [Option('s', "scan", Required = false, Default = "all", 
            HelpText = "Taranacak obje türleri (all, users, computers, groups)")]
        public string ScanType { get; set; } = "all";

        [Option('c', "clear", Required = false, Default = false,
            HelpText = "Veritabanını temizle")]
        public bool ClearDatabase { get; set; }

        [Option('a', "acl", Required = false, Default = true,
            HelpText = "ACL yetkilerini analiz et")]
        public bool AnalyzeACL { get; set; }

        [Option('b', "batch-size", Required = false, Default = 100,
            HelpText = "Toplu işlem boyutu")]
        public int BatchSize { get; set; } = 100;

        [Option('t', "timeout", Required = false, Default = 30,
            HelpText = "Timeout süresi (saniye)")]
        public int TimeoutSeconds { get; set; } = 30;

        [Option('v', "verbose", Required = false, Default = false,
            HelpText = "Detaylı log çıktısı")]
        public bool Verbose { get; set; }

        [Option('d', "dry-run", Required = false, Default = false,
            HelpText = "Sadece tarama yap, veritabanına kaydetme")]
        public bool DryRun { get; set; }

        [Option('o', "output", Required = false,
            HelpText = "Çıktı dosyası yolu (JSON format)")]
        public string? OutputFile { get; set; }

        [Option('l', "log-file", Required = false,
            HelpText = "Log dosyası yolu")]
        public string? LogFile { get; set; }
    }
}
