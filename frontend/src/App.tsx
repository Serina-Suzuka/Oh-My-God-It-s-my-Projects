import { Outlet } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <main className="container">
        <Outlet />
      </main>
    </AuthProvider>
  );
}
