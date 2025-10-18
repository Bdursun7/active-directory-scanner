/**
 * Active Directory Scanner - Ana React uygulaması
 * Dashboard, Users, Computers, Groups sayfalarını yönetir
 */
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Dashboard from './components/Dashboard';
import UsersList from './pages/UsersList';
import ComputersList from './pages/ComputersList';
import GroupsList from './pages/GroupsList';
import UserDetail from './pages/UserDetail';
import ComputerDetail from './pages/ComputerDetail';
import GroupDetail from './pages/GroupDetail';
import './App.css';

/**
 * React Query client yapılandırması
 * API çağrıları için cache ve retry ayarları
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, 
      refetchOnMount: false, 
    },
  },
});

/**
 * Ana uygulama bileşeni
 * Routing ve global state yönetimini sağlar
 */
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="app">
          <nav className="app-nav">
            <div className="app-nav__container">
              <Link to="/" className="app-nav__logo">
                AD Scanner
              </Link>
              <div className="app-nav__links">
                <Link to="/" className="app-nav__link">Dashboard</Link>
                <Link to="/users" className="app-nav__link">Users</Link>
                <Link to="/computers" className="app-nav__link">Computers</Link>
                <Link to="/groups" className="app-nav__link">Groups</Link>
              </div>
            </div>
          </nav>
          
          <main className="app-main">
            <div className="route-wrapper">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/users" element={<UsersList />} />
                <Route path="/users/:distinguishedName" element={<UserDetail />} />
                <Route path="/computers" element={<ComputersList />} />
                <Route path="/computers/:distinguishedName" element={<ComputerDetail />} />
                <Route path="/groups" element={<GroupsList />} />
                <Route path="/groups/:distinguishedName" element={<GroupDetail />} />
              </Routes>
            </div>
          </main>
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App
