import React, { useState } from 'react';
import './AuthPage.css';

const AuthPage = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: '', password: '', email: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real app, you'd call the axios.post('/api/auth/login') here
    console.log("Form Submitted", formData);
    onLoginSuccess(); // Temporary skip for testing
  };

  return (
    <div className="auth-container">
      <div className="auth-glass-box">
        <h1 className="auth-title">NEO<span>WATCHER</span></h1>
        <p className="auth-subtitle">{isLogin ? "Deep Space Access" : "Join the Observatory"}</p>
        
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <input 
              type="email" 
              placeholder="Email Address" 
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
              required 
            />
          )}
          <input 
            type="text" 
            placeholder="Username" 
            onChange={(e) => setFormData({...formData, username: e.target.value})} 
            required 
          />
          <input 
            type="password" 
            placeholder="Password" 
            onChange={(e) => setFormData({...formData, password: e.target.value})} 
            required 
          />
          <button type="submit" className="auth-button">
            {isLogin ? "ENTER ORBIT" : "INITIALIZE ACCOUNT"}
          </button>
        </form>

        <p className="auth-switch" onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? "New Explorer? Register Here" : "Already a member? Login"}
        </p>
      </div>
    </div>
  );
};

export default AuthPage;