using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using ADScanner.Models;
using ADScanner.Services.Interfaces;

namespace ADScanner.Services
{
    /// <summary>
    /// Ana tarama işlemlerini koordine eden servis sınıfı
    /// </summary>
    public class ScannerService : IScannerService
    {
        private readonly ILogger<ScannerService>    _logger;
        private readonly IActiveDirectoryService    _adService;
        private readonly INeo4jService              _neo4jService;
        private readonly IACLAnalysisService        _aclAnalysisService;
        private readonly AppConfiguration           _config;

        public ScannerService(
            ILogger<ScannerService> logger,
            IActiveDirectoryService adService,
            INeo4jService           neo4jService,
            IACLAnalysisService     aclAnalysisService,
            AppConfiguration        config)
        {
            _logger             = logger                ?? throw new ArgumentNullException(nameof(logger));
            _adService          = adService             ?? throw new ArgumentNullException(nameof(adService));
            _neo4jService       = neo4jService          ?? throw new ArgumentNullException(nameof(neo4jService));
            _aclAnalysisService = aclAnalysisService    ?? throw new ArgumentNullException(nameof(aclAnalysisService));
            _config             = config                ?? throw new ArgumentNullException(nameof(config));
        }

        /// <summary>
        /// Ana tarama işlemini başlatır
        /// </summary>
        public async Task<ScanResult> ScanAsync(CommandLineOptions options)
        {
            var result      = new ScanResult();
            var statistics  = new ScanStatistics();

            try
            {
                _logger.LogInformation("Tarama işlemi başlatılıyor...");

                // Neo4j bağlantısını kur (opsiyonel) - Retry mechanism ile
                try
                {
                    await ExceptionHandlingService.RetryAsync(
                        async () => await _neo4jService.ConnectAsync(),
                        maxRetries      : 3,
                        baseDelay       : TimeSpan.FromSeconds(2),
                        logger          : _logger,
                        operationName   : "Neo4j Connection"
                    );
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Neo4j bağlantısı kurulamadı, sadece AD taraması yapılacak");
                }

                // Veritabanını temizle (eğer isteniyorsa)
                if (options.ClearDatabase)
                {
                    _logger.LogInformation("Veritabanı temizleniyor...");
                    await _neo4jService.ClearDatabaseAsync();
                }

                var allObjects = new List<ADObject>();

                // Tarama türüne göre işlem yap
                switch (options.ScanType.ToLower())
                {
                    case "all":
                    case "users":
                        var users = await ScanUsersAsync();
                        allObjects.AddRange(users);
                        statistics.UserCount = users.Count;
                        break;

                    case "computers":
                        var computers = await ScanComputersAsync();
                        allObjects.AddRange(computers);
                        statistics.ComputerCount = computers.Count;
                        break;

                    case "groups":
                        var groups = await ScanGroupsAsync();
                        allObjects.AddRange(groups);
                        statistics.GroupCount = groups.Count;
                        break;

                    default:
                        throw new ArgumentException($"Geçersiz tarama türü: {options.ScanType}");
                }

                // Eğer "all" seçildiyse tüm türleri tara
                if (options.ScanType.ToLower() == "all")
                {
                    var computers   = await ScanComputersAsync();
                    var groups      = await ScanGroupsAsync();
                    
                    allObjects.AddRange(computers);
                    allObjects.AddRange(groups);
                    
                    statistics.ComputerCount    = computers.Count;
                    statistics.GroupCount       = groups.Count;
                }

                // Dry run değilse veritabanına kaydet
                if (!options.DryRun)
                {
                    await SaveToDatabaseAsync(allObjects, options);
                }
                else
                {
                    _logger.LogInformation("Dry run modu - veritabanına kayıt yapılmadı");
                }

                // İstatistikleri güncelle
                statistics.TotalObjects = allObjects.Count;
                result.Statistics       = statistics;
                result.Success          = true;

                _logger.LogInformation("Tarama tamamlandı. Toplam {Count} obje işlendi", allObjects.Count);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Tarama sırasında hata oluştu");
                result.Success      = false;
                result.ErrorMessage = ex.Message;
                
                // Specific exception handling
                if (ex is Neo4jConnectionException)
                {
                    result.ErrorMessage = "Neo4j bağlantı hatası: " + ex.Message;
                }
                else if (ex is ActiveDirectoryException)
                {
                    result.ErrorMessage = "Active Directory hatası: " + ex.Message;
                }
                else if (ex is ScanTimeoutException)
                {
                    result.ErrorMessage = "Tarama zaman aşımı: " + ex.Message;
                }
            }

            return result;
        }

        /// <summary>
        /// User objelerini tarar
        /// </summary>
        private Task<List<ADUser>> ScanUsersAsync()
        {
            _logger.LogInformation("User objeleri taranıyor...");
            
            try
            {
                var users = _adService.ScanUsers();
                _logger.LogInformation("{Count} adet User objesi bulundu", users.Count);
                return Task.FromResult(users);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "User objeleri taranırken hata oluştu");
                throw;
            }
        }

        /// <summary>
        /// Computer objelerini tarar
        /// </summary>
        private Task<List<ADComputer>> ScanComputersAsync()
        {
            _logger.LogInformation("Computer objeleri taranıyor...");
            
            try
            {
                var computers = _adService.ScanComputers();
                _logger.LogInformation("{Count} adet Computer objesi bulundu", computers.Count);
                return Task.FromResult(computers);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Computer objeleri taranırken hata oluştu");
                throw;
            }
        }

        /// <summary>
        /// Group objelerini tarar
        /// </summary>
        private Task<List<ADGroup>> ScanGroupsAsync()
        {
            _logger.LogInformation("Group objeleri taranıyor...");
            
            try
            {
                var groups = _adService.ScanGroups();
                _logger.LogInformation("{Count} adet Group objesi bulundu", groups.Count);
                return Task.FromResult(groups);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Group objeleri taranırken hata oluştu");
                throw;
            }
        }

        /// <summary>
        /// Objeleri veritabanına kaydeder
        /// </summary>
        private async Task SaveToDatabaseAsync(List<ADObject> allObjects, CommandLineOptions options)
        {
            _logger.LogInformation("Objeler veritabanına kaydediliyor...");

            try
            {
                // Obje türlerine göre grupla
                var users       = allObjects.OfType<ADUser>().ToList();
                var computers   = allObjects.OfType<ADComputer>().ToList();
                var groups      = allObjects.OfType<ADGroup>().ToList();

                // Batch işleme için grupla
                var userBatches     = users.Chunk(_config.Scanner.BatchSize);
                var computerBatches = computers.Chunk(_config.Scanner.BatchSize);
                var groupBatches    = groups.Chunk(_config.Scanner.BatchSize);

                // User objelerini kaydet
                foreach (var batch in userBatches)
                {
                    await _neo4jService.SaveUsersAsync(batch.ToList());
                }

                // Computer objelerini kaydet
                foreach (var batch in computerBatches)
                {
                    await _neo4jService.SaveComputersAsync(batch.ToList());
                }

                // Group objelerini kaydet
                foreach (var batch in groupBatches)
                {
                    await _neo4jService.SaveGroupsAsync(batch.ToList());
                }

                // ACL yetkilerini kaydet (eğer analiz ediliyorsa)
                if (options.AnalyzeACL)
                {
                    _logger.LogInformation("ACL yetkileri analiz ediliyor...");
                    await _neo4jService.SaveACLPermissionsAsync(allObjects);
                }

                _logger.LogInformation("Tüm objeler başarıyla kaydedildi");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Objeler veritabanına kaydedilirken hata oluştu");
                throw;
            }
        }
    }

    /// <summary>
    /// Tarama sonucu için sınıf
    /// </summary>
    public class ScanResult
    {
        public bool             Success         { get; set; }
        public string?          ErrorMessage    { get; set; }
        public ScanStatistics?  Statistics      { get; set; }
    }

    /// <summary>
    /// Tarama istatistikleri için sınıf
    /// </summary>
    public class ScanStatistics
    {
        public int UserCount        { get; set; }
        public int ComputerCount    { get; set; }
        public int GroupCount       { get; set; }
        public int TotalObjects     { get; set; }

        public override string ToString()
        {
            return $"Users: {UserCount}, Computers: {ComputerCount}, Groups: {GroupCount}, Total: {TotalObjects}";
        }
    }
}
