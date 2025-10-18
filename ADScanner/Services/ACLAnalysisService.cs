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
    /// ACL analizi ve yetki çıkarımı için servis sınıfı
    /// NTSecurityDescriptor'dan GenericAll, WriteDacl, ForceChangePassword yetkilerini çıkarır
    /// </summary>
    public class ACLAnalysisService : IACLAnalysisService
    {
        private readonly ILogger<ACLAnalysisService> _logger;

        /// <summary>
        /// ACLAnalysisService constructor
        /// Logging servisini enjekte eder
        /// </summary>
        /// <param name="logger">Logging servisi</param>
        public ACLAnalysisService(ILogger<ACLAnalysisService> logger)
        {
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        }

        /// <summary>
        /// NTSecurityDescriptor'dan ACL yetkilerini çıkarır
        /// GenericAll, WriteDacl, ForceChangePassword yetkilerini analiz eder
        /// </summary>
        /// <param name="ntSecurityDescriptor">NTSecurityDescriptor byte array'i</param>
        /// <param name="objectDistinguishedName">Obje distinguished name'i</param>
        /// <returns>Çıkarılan ACL yetkilerinin listesi</returns>
        [System.Runtime.Versioning.SupportedOSPlatform("windows")]
        public List<ACLPermission> ExtractACLPermissions(byte[] ntSecurityDescriptor, string objectDistinguishedName)
        {
            var permissions = new List<ACLPermission>();

            try
            {
                _logger.LogInformation("🔍 ACL Debug - ExtractACLPermissions başladı: {DistinguishedName}", objectDistinguishedName);
                Console.WriteLine($"🔍 ACL Debug - ExtractACLPermissions başladı: {objectDistinguishedName}");
                
                if (ntSecurityDescriptor == null || ntSecurityDescriptor.Length == 0)
                {
                    _logger.LogWarning("NTSecurityDescriptor boş: {DistinguishedName}", objectDistinguishedName);
                    return permissions;
                }

                _logger.LogInformation("🔍 ACL Debug - NTSecurityDescriptor boyutu: {Size} bytes", ntSecurityDescriptor.Length);

                // RawSecurityDescriptor oluştur
                var rawSecurityDescriptor = new RawSecurityDescriptor(ntSecurityDescriptor, 0);
                
                // Discretionary ACL'i al
                var dacl = rawSecurityDescriptor.DiscretionaryAcl;
                if (dacl == null)
                {
                    _logger.LogWarning("DACL bulunamadı: {DistinguishedName}", objectDistinguishedName);
                    return permissions;
                }

                _logger.LogInformation("🔍 ACL Debug - DACL bulundu, ACE sayısı: {Count}", dacl.Count);

                // Her ACE'i işle
                foreach (GenericAce ace in dacl)
                {
                    try
                    {
                        _logger.LogInformation("🔍 ACL Debug - ACE işleniyor: AceType={AceType}", ace.AceType);

                        var permission = ProcessACE(ace, objectDistinguishedName);
                        if (permission != null)
                        {
                            _logger.LogInformation("🔍 ACL Debug - Permission oluşturuldu: {PermissionType} -> {TrusteeName}", 
                                permission.PermissionType, permission.TrusteeName);
                            permissions.Add(permission);
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning(ex, "ACE işlenirken hata: {DistinguishedName}", objectDistinguishedName);
                    }
                }

                _logger.LogInformation("🔍 ACL Debug - Toplam {Count} permission bulundu: {DistinguishedName}", 
                    permissions.Count, objectDistinguishedName);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "ACL analizi sırasında hata: {DistinguishedName}", objectDistinguishedName);
            }

            return permissions;
        }

        /// <summary>
        /// ACE'den ACLPermission objesi oluşturur
        /// </summary>
        private ACLPermission? ProcessACE(GenericAce ace, string objectDistinguishedName)
        {
            try
            {
                _logger.LogInformation("🔍 ACL Debug - ProcessACE: AceType={AceType}", ace.AceType);

                // Sadece CommonAce ve ObjectAce türlerini işle
                if (ace is not CommonAce commonAce)
                {
                    _logger.LogInformation("🔍 ACL Debug - ACE türü desteklenmiyor: {AceType}", ace.AceType);
                    return null;
                }

                // Sadece belirli yetki türlerini işle
                if (!IsRelevantPermission(commonAce.AccessMask))
                {
                    _logger.LogInformation("🔍 ACL Debug - Permission ilgili değil, atlanıyor: {AccessMask}", commonAce.AccessMask);
                    return null;
                }

                var permission = new ACLPermission
                {
                    TrusteeSid      = commonAce.SecurityIdentifier.Value,
                    TrusteeName     = GetTrusteeName(commonAce.SecurityIdentifier),
                    TrusteeType     = GetTrusteeType(commonAce.SecurityIdentifier),
                    PermissionType  = GetPermissionType(commonAce.AccessMask),
                    AccessType      = commonAce.AceType == AceType.AccessAllowed ? "Allow" : "Deny",
                    IsInherited     = commonAce.IsInherited
                };

                return permission;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "ACE işlenirken hata: {DistinguishedName}", objectDistinguishedName);
                return null;
            }
        }

        /// <summary>
        /// İlgili yetki türlerini kontrol eder
        /// </summary>
        private bool IsRelevantPermission(int accessMask)
        {
            // GenericAll, WriteDacl, GenericWrite, WriteProperty yetkilerini kontrol et
            // ForceChangePassword WriteProperty altında gelir
            return (accessMask & (int)ActiveDirectoryRights.GenericAll)     != 0 ||
                   (accessMask & (int)ActiveDirectoryRights.WriteDacl)      != 0 ||
                   (accessMask & (int)ActiveDirectoryRights.GenericWrite)   != 0 ||
                   (accessMask & (int)ActiveDirectoryRights.WriteProperty)  != 0;
        }

        /// <summary>
        /// Access mask'ten permission type'ı çıkarır
        /// </summary>
        private string GetPermissionType(int accessMask)
        {
            if ((accessMask & (int)ActiveDirectoryRights.GenericAll)    != 0)
                return "GenericAll";
            if ((accessMask & (int)ActiveDirectoryRights.WriteDacl)     != 0)
                return "WriteDacl";
            if ((accessMask & (int)ActiveDirectoryRights.GenericWrite)  != 0)
                return "GenericWrite";
            if ((accessMask & (int)ActiveDirectoryRights.WriteProperty) != 0)
                return "WriteProperty";
            
            return "Other";
        }

        /// <summary>
        /// SecurityIdentifier'dan trustee name'i alır
        /// </summary>
        [System.Runtime.Versioning.SupportedOSPlatform("windows")]
        private string GetTrusteeName(SecurityIdentifier sid)
        {
            try
            {
                var identity = sid.Translate(typeof(NTAccount));
                return identity?.Value ?? sid.Value;
            }
            catch (IdentityNotMappedException)
            {
                // Bu normal bir durum - SID artık mevcut olmayan bir hesaba ait olabilir
                _logger.LogInformation("🔍 ACL Debug - SID çevrilemedi (hesap silinmiş olabilir): {Sid}", sid.Value);
                return sid.Value;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Trustee name alınırken beklenmeyen hata: {Sid}", sid.Value);
                return sid.Value;
            }
        }

        /// <summary>
        /// SecurityIdentifier'dan trustee type'ı alır
        /// </summary>
        [System.Runtime.Versioning.SupportedOSPlatform("windows")]
        private string GetTrusteeType(SecurityIdentifier sid)
        {
            try
            {
                if (sid.IsAccountSid())
                {
                    if (sid.IsWellKnown(WellKnownSidType.AccountAdministratorSid) ||
                        sid.IsWellKnown(WellKnownSidType.AccountDomainAdminsSid))
                        return "Administrator";
                    
                    if (sid.IsWellKnown(WellKnownSidType.AccountGuestSid))
                        return "Guest";
                    
                    return "User";
                }
                
                if (sid.IsWellKnown(WellKnownSidType.WorldSid))
                    return "Everyone";
                
                if (sid.IsWellKnown(WellKnownSidType.AuthenticatedUserSid))
                    return "Authenticated Users";
                
                if (sid.IsWellKnown(WellKnownSidType.LocalSystemSid))
                    return "System";
                
                return "Unknown";
            }
            catch (Exception ex)
            {
                _logger.LogDebug(ex, "Trustee type alınırken hata: {Sid}", sid.Value);
                return "Unknown";
            }
        }
    }
}
