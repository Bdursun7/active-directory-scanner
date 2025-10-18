# Active Directory Backend API

Bu proje, Active Directory verilerini Neo4j grafik veritabanında saklayan ve REST API ile sunan Django tabanlı bir backend uygulamasıdır.

### Dependencies
```bash
# Tüm dependencies requirements.txt dosyasında tanımlanmıştır
pip install -r requirements.txt
```

## ⚙️ Kurulum

### 1. Gereksinimler
```bash
# Python 3.8+ gerekli
python --version

# Neo4j veritabanı gerekli
# Neo4j Desktop veya Community Edition
```

### 2. Proje Kurulumu
```bash
# Proje dizinine git
cd BackendAPI

# Virtual environment oluştur
python -m venv venv

# Virtual environment aktifleştir
# Windows
venv\Scripts\activate

# Dependencies yükle
pip install -r requirements.txt

# Projeyi çalıştır
python manage.py runserver
```

## 🔧 Konfigürasyon

### Environment Variables
`.env` dosyası oluşturun:
```env
# Neo4j Configuration
NEO4J_URI=bolt://localhost:7687
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=your_password
NEO4J_DATABASE=neo4j

# Django Configuration
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
```

### Django Settings
`ad_backend/settings.py` dosyasında:
```python
# Neo4j Configuration
DATABASE_URL = os.getenv('NEO4J_URI', 'bolt://localhost:7687')
NEOMODEL_NEO4J_BOLT_URL = os.getenv('NEO4J_URI', 'bolt://localhost:7687')
NEOMODEL_NEO4J_USER = os.getenv('NEO4J_USERNAME', 'neo4j')
NEOMODEL_NEO4J_PASSWORD = os.getenv('NEO4J_PASSWORD', 'password')

# CORS Configuration
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
```

## 🎭 Mock Data Oluşturma

### Management Command
```bash
# Mock data oluştur
python manage.py create_mock_data --users 5 --computers 5 --groups 5

# Özel veri oluştur
python manage.py create_mock_data --users 10 --computers 8 --groups 6
```

### Mock Data Özellikleri
- **Realistic Data**        : Gerçekçi kullanıcı, bilgisayar ve grup verileri
- **Relationships**         : Kullanıcı-grup-bilgisayar ilişkileri
- **ACL Permissions**       : Detaylı yetki matrisi
- **Additional Properties** : Frontend için ek özellikler
