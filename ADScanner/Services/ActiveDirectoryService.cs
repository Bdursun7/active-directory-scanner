using System;
using System.Collections.Generic;
using System.DirectoryServices;
using System.Security.AccessControl;
using System.Security.Principal;
using Microsoft.Extensions.Logging;
using ADScanner.Models;
using ADScanner.Services.Interfaces;

namespace ADScanner.Services
{
    /// <summary>
    /// Active Directory işlemlerini yöneten servis sınıfı
    /// User, Computer ve Group objelerini tarar, NTSecurityDescriptor'ları işler
    /// </summary>
    public class ActiveDirectoryService : IActiveDirectoryService
    {
        private readonly ILogger<ActiveDirectoryService>    _logger;
        private readonly ActiveDirectoryConfig              _config;
        private readonly string                             _connectionString;
        private readonly IACLAnalysisService                _aclAnalysisService;

        /// <summary>
        /// ActiveDirectoryService constructor
        /// Bağımlılıkları enjekte eder ve LDAP bağlantı string'ini oluşturur
        /// </summary>
        /// <param name="logger">Logging servisi</param>
        /// <param name="config">Active Directory yapılandırması</param>
        /// <param name="aclAnalysisService">ACL analiz servisi</param>
        public ActiveDirectoryService(ILogger<ActiveDirectoryService> logger, ActiveDirectoryConfig config, IACLAnalysisService aclAnalysisService)
        {
            _logger             = logger                ?? throw new ArgumentNullException(nameof(logger));
            _config             = config                ?? throw new ArgumentNullException(nameof(config));
            _aclAnalysisService = aclAnalysisService    ?? throw new ArgumentNullException(nameof(aclAnalysisService));
            
            // LDAP bağlantı string'i oluştur
            _connectionString = _config.UseSSL 
                ? $"LDAPS://{_config.Server}:{_config.Port}/{_config.BaseDN}"
                : $"LDAP://{_config.Server}:{_config.Port}/{_config.BaseDN}";
        }

        /// <summary>
        /// Tüm User objelerini tarar
        /// DistinguishedName, ObjectSid, ServicePrincipalName, NTSecurityDescriptor, WhenCreated özniteliklerini toplar
        /// </summary>
        /// <returns>Bulunan User objelerinin listesi</returns>
        public List<ADUser> ScanUsers()
        {
            _logger.LogInformation("User objeleri taranıyor...");
            var users = new List<ADUser>();

            try
            {
                using var directoryEntry    = new DirectoryEntry(_connectionString, _config.Username, _config.Password);
                using var searcher          = new DirectorySearcher(directoryEntry)
                {
                    Filter      = "(&(objectClass=user)(objectCategory=person))",
                    SearchScope = SearchScope.Subtree
                };

                // Gerekli öznitelikleri ekle
                searcher.PropertiesToLoad.AddRange(new[]
                {
                    "distinguishedName", "objectSid", "servicePrincipalName", 
                    "ntSecurityDescriptor", "whenCreated"
                });

                using var results = searcher.FindAll();
                
                foreach (SearchResult result in results)
                {
                    try
                    {
                        var user = CreateUserFromSearchResult(result);
                        if (user != null)
                        {
                            users.Add(user);
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning(ex, "User objesi işlenirken hata: {DistinguishedName}", 
                            result.Properties["distinguishedName"]?[0]?.ToString());
                    }
                }

                _logger.LogInformation("{Count} adet User objesi bulundu", users.Count);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "User objeleri taranırken hata oluştu");
                throw;
            }

            return users;
        }

        /// <summary>
        /// Tüm Computer objelerini tarar
        /// </summary>
        public List<ADComputer> ScanComputers()
        {
            _logger.LogInformation("Computer objeleri taranıyor...");
            var computers = new List<ADComputer>();

            try
            {
                using var directoryEntry    = new DirectoryEntry(_connectionString, _config.Username, _config.Password);
                using var searcher          = new DirectorySearcher(directoryEntry)
                {
                    Filter      = "(&(objectClass=computer)(objectCategory=computer))",
                    SearchScope = SearchScope.Subtree
                };

                searcher.PropertiesToLoad.AddRange(new[]
                {
                    "distinguishedName", "objectSid", "operatingSystem", 
                    "ntSecurityDescriptor", "whenCreated"
                });

                using var results = searcher.FindAll();
                
                foreach (SearchResult result in results)
                {
                    try
                    {
                        var computer = CreateComputerFromSearchResult(result);
                        if (computer != null)
                        {
                            computers.Add(computer);
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning(ex, "Computer objesi işlenirken hata: {DistinguishedName}", 
                            result.Properties["distinguishedName"]?[0]?.ToString());
                    }
                }

                _logger.LogInformation("{Count} adet Computer objesi bulundu", computers.Count);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Computer objeleri taranırken hata oluştu");
                throw;
            }

            return computers;
        }

        /// <summary>
        /// Tüm Group objelerini tarar
        /// </summary>
        public List<ADGroup> ScanGroups()
        {
            _logger.LogInformation("Group objeleri taranıyor...");
            var groups = new List<ADGroup>();

            try
            {
                using var directoryEntry    = new DirectoryEntry(_connectionString, _config.Username, _config.Password);
                using var searcher          = new DirectorySearcher(directoryEntry)
                {
                    Filter      = "(&(objectClass=group)(objectCategory=group))",
                    SearchScope = SearchScope.Subtree
                };

                searcher.PropertiesToLoad.AddRange(new[]
                {
                    "distinguishedName", "objectSid", "description", 
                    "ntSecurityDescriptor", "whenCreated"
                });

                using var results = searcher.FindAll();
                
                foreach (SearchResult result in results)
                {
                    try
                    {
                        var group = CreateGroupFromSearchResult(result);
                        if (group != null)
                        {
                            groups.Add(group);
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning(ex, "Group objesi işlenirken hata: {DistinguishedName}", 
                            result.Properties["distinguishedName"]?[0]?.ToString());
                    }
                }

                _logger.LogInformation("{Count} adet Group objesi bulundu", groups.Count);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Group objeleri taranırken hata oluştu");
                throw;
            }

            return groups;
        }

        /// <summary>
        /// SearchResult'tan ADUser objesi oluşturur
        /// </summary>
        private ADUser? CreateUserFromSearchResult(SearchResult result)
        {
            if (result.Properties["distinguishedName"].Count == 0) return null;

            var user = new ADUser
            {
                DistinguishedName       = result.Properties["distinguishedName"][0].ToString() ?? string.Empty,
                ObjectSid               = GetObjectSid(result),
                ServicePrincipalName    = result.Properties["servicePrincipalName"].Count > 0 
                    ? result.Properties["servicePrincipalName"][0].ToString() ?? string.Empty 
                    : string.Empty,
                WhenCreated = GetWhenCreated(result)
            };

            // NTSecurityDescriptor'ı işle
            ProcessNTSecurityDescriptor(result, user);

            return user;
        }

        /// <summary>
        /// SearchResult'tan ADComputer objesi oluşturur
        /// </summary>
        private ADComputer? CreateComputerFromSearchResult(SearchResult result)
        {
            if (result.Properties["distinguishedName"].Count == 0) return null;

            var computer = new ADComputer
            {
                DistinguishedName   = result.Properties["distinguishedName"][0].ToString() ?? string.Empty,
                ObjectSid           = GetObjectSid(result),
                OperatingSystem     = result.Properties["operatingSystem"].Count > 0 
                    ? result.Properties["operatingSystem"][0].ToString() ?? string.Empty 
                    : string.Empty,
                WhenCreated = GetWhenCreated(result)
            };

            ProcessNTSecurityDescriptor(result, computer);

            return computer;
        }

        /// <summary>
        /// SearchResult'tan ADGroup objesi oluşturur
        /// </summary>
        private ADGroup? CreateGroupFromSearchResult(SearchResult result)
        {
            if (result.Properties["distinguishedName"].Count == 0) return null;

            var group = new ADGroup
            {
                DistinguishedName   = result.Properties["distinguishedName"][0].ToString() ?? string.Empty,
                ObjectSid           = GetObjectSid(result),
                Description         = result.Properties["description"].Count > 0 
                    ? result.Properties["description"][0].ToString() ?? string.Empty 
                    : string.Empty,
                WhenCreated = GetWhenCreated(result)
            };

            ProcessNTSecurityDescriptor(result, group);

            return group;
        }

        /// <summary>
        /// ObjectSid'i güvenli şekilde alır
        /// </summary>
        private string GetObjectSid(SearchResult result)
        {
            try
            {
                if (result.Properties["objectSid"].Count > 0)
                {
                    var sidBytes    = (byte[])result.Properties["objectSid"][0];
                    var sid         = new SecurityIdentifier(sidBytes, 0);
                    return sid.Value;
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "ObjectSid alınırken hata");
            }
            return string.Empty;
        }

        /// <summary>
        /// WhenCreated tarihini güvenli şekilde alır
        /// </summary>
        private DateTime GetWhenCreated(SearchResult result)
        {
            try
            {
                if (result.Properties["whenCreated"].Count > 0)
                {
                    return DateTime.FromFileTimeUtc((long)result.Properties["whenCreated"][0]);
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "WhenCreated alınırken hata");
            }
            return DateTime.MinValue;
        }

        /// <summary>
        /// NTSecurityDescriptor'ı işler ve ACL yetkilerini çıkarır
        /// </summary>
        private void ProcessNTSecurityDescriptor(SearchResult result, ADObject adObject)
        {
            try
            {
                if (result.Properties["ntSecurityDescriptor"].Count > 0)
                {
                    var sdBytes = (byte[])result.Properties["ntSecurityDescriptor"][0];
                    adObject.NTSecurityDescriptor = sdBytes;

                    // ACL analizi yap
                    var permissions = _aclAnalysisService.ExtractACLPermissions(sdBytes, adObject.DistinguishedName);
                    adObject.Permissions.AddRange(permissions);
                    
                    _logger.LogDebug("{Count} ACL yetkisi çıkarıldı: {DistinguishedName}", 
                        permissions.Count, adObject.DistinguishedName);
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "NTSecurityDescriptor işlenirken hata: {DistinguishedName}", 
                    adObject.DistinguishedName);
            }
        }
    }
}
