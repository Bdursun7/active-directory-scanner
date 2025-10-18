# Active Directory Frontend

Bu proje, Active Directory verilerini görselleştiren ve yöneten modern bir React frontend uygulamasıdır.

## 🛠 Teknoloji Stack

### Core Framework
- **React 19.1.1**: UI framework
- **TypeScript 5.9.3**: Type safety
- **Vite 7.1.9**: Build tool ve dev server

### UI & Data Management
- **TanStack Table 8.21.3**: Gelişmiş tablo komponenti
- **TanStack Query 5.90.3**: Server state management
- **React Router DOM 6.8.1**: Client-side routing
- **Axios 1.12.2**: HTTP client

### Dependencies
```json
{
  "react": "^19.1.1",
  "react-dom": "^19.1.1",
  "react-router-dom": "^6.8.1",
  "@tanstack/react-query": "^5.90.3",
  "@tanstack/react-table": "^8.21.3",
  "axios": "^1.12.2",
  "typescript": "~5.9.3"
}
```

## ⚙️ Kurulum

### 1. Gereksinimler
```bash
# Node.js 18+ gerekli
node --version
npm --version

# Backend API çalışıyor olmalı
# http://localhost:8000/api/v1/
```

### 2. Proje Kurulumu
```bash
# Proje dizinine git
cd Frontend

# Dependencies yükle
npm install

# Development server başlat
npm run dev

# Build oluştur
npm run build

# Preview build
npm run preview
```