using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using Neo4jClient;
using ADScanner.Models;
using ADScanner.Services.Interfaces;

namespace ADScanner.Services
{
    /// <summary>
    /// Neo4j veritabanı işlemlerini yöneten servis sınıfı
    /// AD objelerini kaydeder, ACL yetkilerini işler ve istatistikleri getirir
    /// </summary>
    public class Neo4jService : INeo4jService
    {
        private readonly ILogger<Neo4jService>  _logger;
        private readonly Neo4jConfig            _config;
        private readonly GraphClient            _client;

        /// <summary>
        /// Neo4jService constructor
        /// Neo4j bağlantısını yapılandırır
        /// </summary>
        /// <param name="logger">Logging servisi</param>
        /// <param name="config">Neo4j yapılandırması</param>
        public Neo4jService(ILogger<Neo4jService> logger, Neo4jConfig config)
        {
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
            _config = config ?? throw new ArgumentNullException(nameof(config));
            
            _client = new GraphClient(new Uri(_config.Uri), _config.Username, _config.Password);
        }

        /// <summary>
        /// Neo4j bağlantısını başlatır
        /// Veritabanına bağlanır ve bağlantı durumunu kontrol eder
        /// </summary>
        /// <returns>Bağlantı işlemi</returns>
        public async Task ConnectAsync()
        {
            try
            {
                await _client.ConnectAsync();
                _logger.LogInformation("Neo4j bağlantısı başarılı: {Uri}", _config.Uri);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Neo4j bağlantısı kurulamadı");
                throw;
            }
        }

        /// <summary>
        /// Neo4j bağlantısını kapatır
        /// </summary>
        public void Disconnect()
        {
            try
            {
                _client?.Dispose();
                _logger.LogInformation("Neo4j bağlantısı kapatıldı");
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Neo4j bağlantısı kapatılırken hata");
            }
        }

        /// <summary>
        /// Veritabanını temizler (tüm AD objelerini siler)
        /// </summary>
        public async Task ClearDatabaseAsync()
        {
            try
            {
                _logger.LogInformation("Veritabanı temizleniyor...");
                
                await _client.Cypher
                    .Match("(n)")
                    .Where("n:ADUser OR n:ADComputer OR n:ADGroup")
                    .DetachDelete("n")
                    .ExecuteWithoutResultsAsync();

                _logger.LogInformation("Veritabanı temizlendi");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Veritabanı temizlenirken hata oluştu");
                throw;
            }
        }

        /// <summary>
        /// User objelerini Neo4j'e kaydeder
        /// </summary>
        public async Task SaveUsersAsync(List<ADUser> users)
        {
            if (users == null || !users.Any())
            {
                _logger.LogWarning("Kaydedilecek User objesi bulunamadı");
                return;
            }

            try
            {
                _logger.LogInformation("{Count} adet User objesi Neo4j'e kaydediliyor...", users.Count);

                foreach (var user in users)
                {
                    await _client.Cypher
                        .Merge("(u:ADUser {distinguishedName: $distinguishedName})")
                        .Set("u.objectSid = $objectSid")
                        .Set("u.servicePrincipalName = $servicePrincipalName")
                        .Set("u.whenCreated = $whenCreated")
                        .Set("u.objectType = $objectType")
                        .WithParams(new
                        {
                            distinguishedName       = user.DistinguishedName,
                            objectSid               = user.ObjectSid,
                            servicePrincipalName    = user.ServicePrincipalName,
                            whenCreated             = user.WhenCreated,
                            objectType              = user.ObjectType
                        })
                        .ExecuteWithoutResultsAsync();
                }

                _logger.LogInformation("{Count} adet User objesi başarıyla kaydedildi", users.Count);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "User objeleri kaydedilirken hata oluştu");
                throw;
            }
        }

        /// <summary>
        /// Computer objelerini Neo4j'e kaydeder
        /// </summary>
        public async Task SaveComputersAsync(List<ADComputer> computers)
        {
            if (computers == null || !computers.Any())
            {
                _logger.LogWarning("Kaydedilecek Computer objesi bulunamadı");
                return;
            }

            try
            {
                _logger.LogInformation("{Count} adet Computer objesi Neo4j'e kaydediliyor...", computers.Count);

                foreach (var computer in computers)
                {
                    await _client.Cypher
                        .Merge("(c:ADComputer {distinguishedName: $distinguishedName})")
                        .Set("c.objectSid = $objectSid")
                        .Set("c.operatingSystem = $operatingSystem")
                        .Set("c.whenCreated = $whenCreated")
                        .Set("c.objectType = $objectType")
                        .WithParams(new
                        {
                            distinguishedName   = computer.DistinguishedName,
                            objectSid           = computer.ObjectSid,
                            operatingSystem     = computer.OperatingSystem,
                            whenCreated         = computer.WhenCreated,
                            objectType          = computer.ObjectType
                        })
                        .ExecuteWithoutResultsAsync();
                }

                _logger.LogInformation("{Count} adet Computer objesi başarıyla kaydedildi", computers.Count);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Computer objeleri kaydedilirken hata oluştu");
                throw;
            }
        }

        /// <summary>
        /// Group objelerini Neo4j'e kaydeder
        /// </summary>
        public async Task SaveGroupsAsync(List<ADGroup> groups)
        {
            if (groups == null || !groups.Any())
            {
                _logger.LogWarning("Kaydedilecek Group objesi bulunamadı");
                return;
            }

            try
            {
                _logger.LogInformation("{Count} adet Group objesi Neo4j'e kaydediliyor...", groups.Count);

                foreach (var group in groups)
                {
                    await _client.Cypher
                        .Merge("(g:ADGroup {distinguishedName: $distinguishedName})")
                        .Set("g.objectSid = $objectSid")
                        .Set("g.description = $description")
                        .Set("g.whenCreated = $whenCreated")
                        .Set("g.objectType = $objectType")
                        .WithParams(new
                        {
                            distinguishedName   = group.DistinguishedName,
                            objectSid           = group.ObjectSid,
                            description         = group.Description,
                            whenCreated         = group.WhenCreated,
                            objectType          = group.ObjectType
                        })
                        .ExecuteWithoutResultsAsync();
                }

                _logger.LogInformation("{Count} adet Group objesi başarıyla kaydedildi", groups.Count);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Group objeleri kaydedilirken hata oluştu");
                throw;
            }
        }

        /// <summary>
        /// ACL yetkilerini Neo4j'e kaydeder
        /// </summary>
        public async Task SaveACLPermissionsAsync(List<ADObject> allObjects)
        {
            if (allObjects == null || !allObjects.Any())
            {
                _logger.LogWarning("Kaydedilecek ACL yetkisi bulunamadı");
                return;
            }

            try
            {
                _logger.LogInformation("ACL yetkileri Neo4j'e kaydediliyor...");

                foreach (var obj in allObjects)
                {
                    // Bu objenin sahip olduğu yetkiler
                    foreach (var permission in obj.Permissions)
                    {
                        await _client.Cypher
                            .Match("(source)", "(target)")
                            .Where("source.objectSid = $sourceSid")
                            .AndWhere("target.objectSid = $targetSid")
                            .Create("(source)-[r:HAS_PERMISSION {permissionType: $permissionType, accessType: $accessType, isInherited: $isInherited}]->(target)")
                            .WithParams(new
                            {
                                sourceSid       = obj.ObjectSid,
                                targetSid       = permission.TrusteeSid,
                                permissionType  = permission.PermissionType,
                                accessType      = permission.AccessType,
                                isInherited     = permission.IsInherited
                            })
                            .ExecuteWithoutResultsAsync();
                    }

                    // Bu objeye verilen yetkiler
                    foreach (var permission in obj.GrantedPermissions)
                    {
                        await _client.Cypher
                            .Match("(source)", "(target)")
                            .Where("source.objectSid = $sourceSid")
                            .AndWhere("target.objectSid = $targetSid")
                            .Create("(source)-[r:GRANTED_PERMISSION {permissionType: $permissionType, accessType: $accessType, isInherited: $isInherited}]->(target)")
                            .WithParams(new
                            {
                                sourceSid           = permission.TrusteeSid,
                                targetSid           = obj.ObjectSid,
                                permissionType      = permission.PermissionType,
                                accessType          = permission.AccessType,
                                isInherited         = permission.IsInherited
                            })
                            .ExecuteWithoutResultsAsync();
                    }
                }

                _logger.LogInformation("ACL yetkileri başarıyla kaydedildi");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "ACL yetkileri kaydedilirken hata oluştu");
                throw;
            }
        }

        /// <summary>
        /// Veritabanı istatistiklerini getirir
        /// </summary>
        public async Task<DatabaseStats> GetDatabaseStatsAsync()
        {
            try
            {
                var userCount = await _client.Cypher
                    .Match("(u:ADUser)")
                    .Return(u => u.Count())
                    .ResultsAsync;

                var computerCount = await _client.Cypher
                    .Match("(c:ADComputer)")
                    .Return(c => c.Count())
                    .ResultsAsync;

                var groupCount = await _client.Cypher
                    .Match("(g:ADGroup)")
                    .Return(g => g.Count())
                    .ResultsAsync;

                return new DatabaseStats
                {
                    UserCount       = (int)userCount.FirstOrDefault(),
                    ComputerCount   = (int)computerCount.FirstOrDefault(),
                    GroupCount      = (int)groupCount.FirstOrDefault()
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Veritabanı istatistikleri alınırken hata oluştu");
                throw;
            }
        }
    }

    /// <summary>
    /// Veritabanı istatistikleri için sınıf
    /// </summary>
    public class DatabaseStats
    {
        public int UserCount        { get; set; }
        public int ComputerCount    { get; set; }
        public int GroupCount       { get; set; }
    }
}
