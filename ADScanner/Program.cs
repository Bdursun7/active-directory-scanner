using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Serilog;
using CommandLine;
using ADScanner.Models;
using ADScanner.Services;
using ADScanner.Services.Interfaces;

namespace ADScanner
{
    /// <summary>
    /// Active Directory Scanner - Ana program sınıfı
    /// Komut satırı argümanlarını işler, servisleri yapılandırır ve tarama işlemini başlatır
    /// </summary>
    public class Program
    {
        private static ILogger<Program>? _logger;
        private static IServiceProvider? _serviceProvider;

        /// <summary>
        /// Ana program giriş noktası
        /// Komut satırı argümanlarını işler ve tarama işlemini başlatır
        /// </summary>
        /// <param name="args">Komut satırı argümanları</param>
        /// <returns>Program çıkış kodu (0: başarılı, 1: hata)</returns>
        public static async Task<int> Main(string[] args)
        {
            try
            {
                // Komut satırı argümanlarını parse et
                var parseResult = Parser.Default.ParseArguments<CommandLineOptions>(args);
                
                if (parseResult.Errors.Any())
                {
                    Console.WriteLine("Geçersiz argümanlar. Yardım için --help kullanın.");
                    return 1;
                }

                var options = parseResult.Value;

                // Servisleri yapılandır
                ConfigureServices(options);

                _logger = _serviceProvider?.GetRequiredService<ILogger<Program>>();
                if (_logger == null)
                {
                    Console.WriteLine("Logger yapılandırılamadı!");
                    return 1;
                }

                _logger.LogInformation("Active Directory Scanner başlatılıyor...");
                _logger.LogInformation("Tarama türü: {ScanType}", options.ScanType);
                _logger.LogInformation("ACL analizi: {AnalyzeACL}", options.AnalyzeACL);
                _logger.LogInformation("Dry run: {DryRun}", options.DryRun);

                // Scanner servisini al
                var scannerService = _serviceProvider?.GetRequiredService<IScannerService>();
                if (scannerService == null)
                {
                    _logger.LogError("ScannerService alınamadı!");
                    return 1;
                }

                // Tarama işlemini başlat
                var result = await scannerService.ScanAsync(options);

                if (result.Success)
                {
                    _logger.LogInformation("Tarama başarıyla tamamlandı!");
                    _logger.LogInformation("İstatistikler: {Stats}", result.Statistics);
                    return 0;
                }
                else
                {
                    _logger.LogError("Tarama sırasında hata oluştu: {Error}", result.ErrorMessage);
                    return 1;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Kritik hata: {ex.Message}");
                return 1;
            }
            finally
            {
                // Neo4j bağlantısını kapat
                var neo4jService = _serviceProvider?.GetService<INeo4jService>();
                neo4jService?.Disconnect();
            }
        }

        /// <summary>
        /// Dependency Injection container'ını yapılandırır
        /// Servisleri kaydeder, logging yapılandırır ve yapılandırma dosyalarını yükler
        /// </summary>
        /// <param name="options">Komut satırı seçenekleri</param>
        private static void ConfigureServices(CommandLineOptions options)
        {
            // Yapılandırma dosyasını yükle
            var configuration = new ConfigurationBuilder()
                .SetBasePath(AppDomain.CurrentDomain.BaseDirectory)
                .AddJsonFile("appsettings.json", optional: false, reloadOnChange: true)
                .Build();

            // Serilog yapılandırması
            var logConfig = new LoggerConfiguration()
                .MinimumLevel.Information()
                .WriteTo.Console();

            // Default log dosyası yolu
            var defaultLogFile = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "..", "logs", "adscanner-.txt");
            
            if (!string.IsNullOrEmpty(options.LogFile))
            {
                logConfig.WriteTo.File(options.LogFile);
            }
            else
            {
                // Default log dosyası - rolling daily
                logConfig.WriteTo.File(
                    defaultLogFile,
                    rollingInterval: RollingInterval.Day,
                    retainedFileCountLimit: 7,
                    fileSizeLimitBytes: 10 * 1024 * 1024, // 10MB
                    rollOnFileSizeLimit: true
                );
            }

            if (options.Verbose)
            {
                logConfig.MinimumLevel.Verbose();
            }

            Log.Logger = logConfig.CreateLogger();

            // Service collection oluştur
            var services = new ServiceCollection();

            // Logging ekle
            services.AddLogging(builder =>
            {
                builder.ClearProviders();
                builder.AddSerilog();
            });

            // Yapılandırma ekle
            services.AddSingleton<IConfiguration>(configuration);
            services.AddSingleton<AppConfiguration>(provider =>
            {
                var config = new AppConfiguration();
                configuration.GetSection("ActiveDirectory").Bind(config.ActiveDirectory);
                configuration.GetSection("Neo4j").Bind(config.Neo4j);
                configuration.GetSection("Scanner").Bind(config.Scanner);
                return config;
            });

            // Config servisleri ekle
            services.AddSingleton<ActiveDirectoryConfig>(provider =>
            {
                var config = new ActiveDirectoryConfig();
                configuration.GetSection("ActiveDirectory").Bind(config);
                return config;
            });
            services.AddSingleton<Neo4jConfig>(provider =>
            {
                var config = new Neo4jConfig();
                configuration.GetSection("Neo4j").Bind(config);
                return config;
            });

            // Servisleri ekle - Interface-based dependency injection
            services.AddSingleton<IACLAnalysisService, ACLAnalysisService>();
            services.AddSingleton<IActiveDirectoryService, ActiveDirectoryService>();
            services.AddSingleton<INeo4jService, Neo4jService>();
            services.AddSingleton<IScannerService, ScannerService>();

            _serviceProvider = services.BuildServiceProvider();
        }
    }
}
