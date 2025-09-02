import { useState } from 'react';
import './App.css';
import RegisterForm from './pages/RegisterForm';
import LoginForm from './pages/LoginForm';
import HomePage from './pages/HomePage';
import AddHotelPage from './pages/AddHotelPage';
import HotelListPage from './pages/HotelListPage';
import HotelDetailsPage from './pages/HotelDetailsPage';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import AddRestaurantPage from './pages/AddRestaurantPage';
import RestaurantListPage from './pages/RestaurantListPage';
import RestaurantDetailsPage from './pages/RestaurantDetailsPage';
import AddTransportPage from './pages/AddTransportPage';
import TransportListPage from './pages/TransportListPage';
import TransportDetailsPage from "./pages/TransportDetailsPage";
import AddCityPage from './pages/AddCityPage';
import CityDetails from './pages/CityDetails';
import AdminUserManagementPage from './pages/AdminUserManagementPage';

function AppRoutes() {
  const [isRegister, setIsRegister] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const navigate = useNavigate();

  const toggleForm = () => {
    setIsRegister(prev => !prev);
  };

  const handleLoginSuccess = (role) => {
    const upperRole = role.toUpperCase();
    setIsAuthenticated(true);
    setUserRole(upperRole);

    // ✅ Navigate only once here (not in useEffect anymore)
    if (upperRole === "HOTEL_MANAGER") {
      navigate("/partner/add-hotel");
    } else if(upperRole ==="RESTAURANT_MANAGER") {
      navigate("/partner/add-restaurant");
    } else if (upperRole === "TRANSPORT_MANAGER"){
      navigate("/partner/add-transport");
    }   else if (upperRole === "ADMIN") {
      navigate("/admin/add-city");}
     else {
      navigate("/home");
    }
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          <div style={styles.wrapper}>
            <nav style={styles.navbar}>
              <span style={{ color: '#007bff', fontWeight: 'bold', fontSize: '28px' }}>✈ MORVision.</span>
            </nav>
            <div style={styles.card}>
              <h2 style={styles.title}>
                <span style={{ color: '#000000' }}>Welcome to </span> <span style={{ color: '#00C0F3' }}>MORVision</span>
              </h2>

              <div style={styles.formContainer}>
                {isRegister ? (
                  <RegisterForm />
                ) : (
                  <LoginForm onLoginSuccess={handleLoginSuccess} />
                )}
              </div>

              <button onClick={toggleForm} style={styles.toggleButton}>
                {isRegister
                  ? 'Already have an account? Login here'
                  : "Don't have an account? Sign Up here."}
              </button>
            </div>
          </div>
        }
      />

      <Route path="/home" element={isAuthenticated ? <HomePage /> : <Navigate to="/" />} />
      <Route path="/partner/add-hotel" element={isAuthenticated && userRole === "HOTEL_MANAGER" ? <AddHotelPage /> : <Navigate to="/" />} />
      <Route path="/partner/add-restaurant" element={isAuthenticated && userRole === "RESTAURANT_MANAGER" ? <AddRestaurantPage /> : <Navigate to="/" /> } />
      <Route  path="/partner/add-transport" element={ isAuthenticated && userRole === "TRANSPORT_MANAGER"  ? <AddTransportPage /> : <Navigate to="/" /> } />
      <Route path="/admin/add-city" element={isAuthenticated && userRole === "ADMIN" ? <AddCityPage /> : <Navigate to="/" />} />
      <Route path="/admin/users" element={isAuthenticated && userRole === "ADMIN" ? <AdminUserManagementPage /> : <Navigate to="/" />} />

      
      {/* ✅ Make /hotels and /hotel/:id accessible even before login */}
      <Route path="/hotels" element={<HotelListPage />} />
      <Route path="/hotel/:id" element={<HotelDetailsPage />} />
      <Route path="/restaurants" element={<RestaurantListPage />} />
      <Route path="/restaurant/:id" element={<RestaurantDetailsPage />} />
      <Route path="/transports" element={<TransportListPage />} />
      <Route path="/transport/:id" element={<TransportDetailsPage />} />
      <Route path="/city/:id" element={<CityDetails />} />

    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;

// ⬇️ Style stays the same
const styles = {
  wrapper: {
    minHeight: '100vh',
    backgroundColor: '#f5f8fa',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    boxSizing: 'border-box',
  },
  navbar: {
    width: '100%',
    height: '80px',
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 20px',
    boxSizing: 'border-box',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: '40px',
    borderRadius: '20px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
    maxWidth: '500px',
    width: '100%',
    marginTop: '40px',
  },
  title: {
    marginBottom: '30px',
    fontWeight: 600,
    fontSize: '24px',
    textAlign: 'center',
  },
  formContainer: {
    width: '100%',
  },
  toggleButton: {
    marginTop: '20px',
    background: 'none',
    border: 'none',
    color: '#00C0F3',
    textDecoration: 'underline',
    cursor: 'pointer',
    fontSize: '14px',
    textAlign: 'center',
    width: '100%',
  }
};
