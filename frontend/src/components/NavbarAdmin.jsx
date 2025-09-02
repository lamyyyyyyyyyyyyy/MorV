import React, { useState } from 'react';
import { Link } from 'react-router-dom';


const NavbarAdmin = ({ onLanguageChange, onLogout }) => {
  const [selectedLang, setSelectedLang] = useState('en');

  const handleChange = (e) => {
    const lang = e.target.value;
    setSelectedLang(lang);
    onLanguageChange(lang); // Notify parent component
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.logo}>
        <span style={{ color: '#007bff', fontWeight: 'bold' }}>✈ MORVision.</span>
      </div>
      <ul style={styles.links}>
  {[
    { label: "Places", path: "/admin/add-city" },
    { label: "Transportation", path: "/admin-transports" },
    { label: "Accommodation", path: "/admin-hotels" },
    { label: "Restoration", path: "/admin-restaurants" },
    { label: "Users", path: "/admin/users" },
    
  ].map((item) => (
    <li key={item.label} style={styles.link}>
      <Link to={item.path} style={styles.linkText}>{item.label}</Link>
    </li>
  ))}
</ul>
      <div style={styles.actions}>
        <select value={selectedLang} onChange={handleChange} style={styles.select}>
          <option value="en">English</option>
          <option value="fr">Français</option>
          <option value="es">Español</option>
          <option value="ar">العربية</option>
        </select>
        <button onClick={onLogout} style={styles.logout}>Logout</button>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 40px',
    backgroundColor: '#f5f5f5',
    borderBottom: '1px solid #ddd',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  logo: {
    fontSize: '1.5rem',
  },
  links: {
    display: 'flex',
    gap: '25px',
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  link: {
    cursor: 'pointer',
    color: '#333',
    fontWeight: 500,
  },
  actions: {
    display: 'flex',
    gap: '15px',
    alignItems: 'center',
  },
  select: {
    padding: '6px 10px',
    borderRadius: '5px',
    border: '1px solid #ccc',
    fontSize: '14px',
  },
  logout: {
    padding: '6px 12px',
    borderRadius: '5px',
    border: 'none',
    backgroundColor: '#007bff',
    color: 'white',
    cursor: 'pointer',
    fontWeight: 500,
  },
  linkText: {
  textDecoration: 'none',
  color: '#333',
  fontWeight: 500,
}

};

export default NavbarAdmin;
