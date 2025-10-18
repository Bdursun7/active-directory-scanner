# Active Directory Scanner

Bu uygulama, Active Directory ortamındaki kullanıcı, bilgisayar ve grup nesnelerini tarayarak belirli özniteliklerini toplar ve bu verileri Neo4j graph veritabanına aktarır.

## Özellikler

- **Active Directory Tarama** : User, Computer ve Group objelerini tarar
- **Öznitelik Çıkarma**       : DistinguishedName, ObjectSid, ServicePrincipalName, OperatingSystem, Description, NTSecurityDescriptor, WhenCreated
- **ACL Analizi**             : GenericAll, WriteDacl, ForceChangePassword yetkilerini analiz eder
- **Neo4j Entegrasyonu**      : Verileri graph veritabanına aktarır
- **Komut Satırı Arayüzü**    : Esnek parametrelerle çalışır
- **Batch İşleme**            : Büyük veri setleri için optimize edilmiş
- **Detaylı Logging**         : Serilog ile kapsamlı log desteği

## Gereksinimler

- .NET 6.0 veya üzeri
- Active Directory erişimi
- Neo4j veritabanı (Community veya Enterprise)
- Windows işletim sistemi (önerilen)

## Kurulum

1. Projeyi klonlayın:
```bash
git clone <repository-url>
cd ADScanner
```

2. NuGet paketlerini yükleyin:
```bash
dotnet restore
```

3. Yapılandırma dosyasını düzenleyin (`appsettings.json`):
```json
{
  "ActiveDirectory": {
    "Server"  : "your-ad-server.com",
    "Port"    : 389,
    "UseSSL"  : false,
    "Username": "domain\\username",
    "Password": "password",
    "BaseDN"  : "DC=example,DC=com"
  },
  "Neo4j": {
    "Uri"     : "bolt://localhost:7687",
    "Username": "neo4j",
    "Password": "your-password",
    "Database": "neo4j"
  }
}
```

4. Uygulamayı derleyin:
```bash
dotnet build
```

## Kullanım

### Temel Kullanım

```bash
# Tüm objeleri tara
dotnet run --scan all

# Sadece kullanıcıları tara
dotnet run --scan users

# Sadece bilgisayarları tara
dotnet run --scan computers

# Sadece grupları tara
dotnet run --scan groups
```

### Gelişmiş Seçenekler

```bash
# Veritabanını temizle ve tara
dotnet run --scan all --clear

# ACL analizi yapmadan tara
dotnet run --scan all --acl false

# Dry run (sadece tarama, kaydetme)
dotnet run --scan all --dry-run

# Detaylı log çıktısı
dotnet run --scan all --verbose

# Özel log dosyası
dotnet run --scan all --log-file "scan.log"

# Toplu işlem boyutunu ayarla
dotnet run --scan all --batch-size 50

# Timeout süresini ayarla
dotnet run --scan all --timeout 60
```

### Komut Satırı Parametreleri

| Parametre       | Kısa |                      Açıklama                          | Varsayılan  |
|-----------------|------|--------------------------------------------------------|-------------|
| `--scan`        | `-s` | Taranacak obje türleri (all, users, computers, groups) | all         |
| `--clear`       | `-c` | Veritabanını temizle                                   | false       |
| `--acl`         | `-a` | ACL yetkilerini analiz et                              | true        |
| `--batch-size`  | `-b` | Toplu işlem boyutu                                     | 100         |
| `--timeout`     | `-t` | Timeout süresi (saniye)                                | 30          |
| `--verbose`     | `-v` | Detaylı log çıktısı                                    | false       |
| `--dry-run`     | `-d` | Sadece tarama yap, kaydetme                            | false       |
| `--output`      | `-o` | Çıktı dosyası yolu                                     | -           |
| `--log-file`    | `-l` | Log dosyası yolu                                       | -           |

## Yapılandırma

### Active Directory Ayarları

```json
{
  "ActiveDirectory": {
    "Server"  : "ad-server.example.com",
    "Port"    : 389,
    "UseSSL"  : false,
    "Username": "domain\\serviceaccount",
    "Password": "secure-password",
    "BaseDN"  : "DC=example,DC=com"
  }
}
```

### Neo4j Ayarları

```json
{
  "Neo4j": {
    "Uri"     : "bolt://localhost:7687",
    "Username": "neo4j",
    "Password": "your-password",
    "Database": "neo4j"
  }
}
```

### Scanner Ayarları

```json
{
  "Scanner"         : {
    "BatchSize"     : 100,
    "MaxRetries"    : 3,
    "TimeoutSeconds": 30
  }
}
```