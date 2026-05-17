import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../store/slices/authSlice';
import { motion } from 'framer-motion';
import styles from './Register.module.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student'
  });
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const result = await dispatch(registerUser(formData)).unwrap();
      navigate('/dashboard');
    } catch (err) {
      setError(err || 'Registration failed');
    }
  };

  return (
    <div className={styles.page}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.4 }}
        className={styles.card}
      >
        <h1>Join TeachSphere</h1>
        <p className="text-body-medium">Create your account to get started</p>
        
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Full Name"
            className={styles.input}
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            required
          />
          <input
            type="email"
            placeholder="Email"
            className={styles.input}
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className={styles.input}
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            required
          />
          <select 
            className={styles.input} 
            value={formData.role}
            onChange={(e) => setFormData({...formData, role: e.target.value})}
          >
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>
          
          {error && <p className={styles.error}>{error}</p>}
          
          <button type="submit" className="btn primary">Create Account</button>
        </form>
        
        <p className={`${styles.footer} text-body-medium`}>
          Already have an account? <Link to="/login" className="text-primary">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;