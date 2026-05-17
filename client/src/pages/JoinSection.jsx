import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiLink, FiArrowRight, FiCheck } from 'react-icons/fi';
import { joinSectionByCode } from '../store/slices/sectionSlice';
import { loadUser } from '../store/slices/authSlice';
import styles from './JoinSection.module.css';

const JoinSection = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      await dispatch(joinSectionByCode(code.trim().toUpperCase())).unwrap();
      dispatch(loadUser());
      setSuccess(true);
      setTimeout(() => navigate('/section/all'), 1500);
    } catch (err) {
      setError(err || 'Invalid code. Please check and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <motion.div 
        className={styles.card}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className={styles.iconWrapper}>
          <FiLink />
        </div>
        
        <h2 className="text-headline-medium">Join a Section</h2>
        <p className="text-body-large">Enter the code provided by your teacher</p>
        
        {!success ? (
          <form onSubmit={handleJoin} className={styles.form}>
            <input 
              type="text"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. JCS-ABC-XYZ"
              className={styles.codeInput}
              maxLength={15}
            />
            
            {error && <div className={styles.error}>{error}</div>}
            
            <button 
              type="submit" 
              className={styles.joinBtn}
              disabled={loading || !code.trim()}
            >
              {loading ? 'Joining...' : 'Join Section'}
              {!loading && <FiArrowRight />}
            </button>
          </form>
        ) : (
          <motion.div 
            className={styles.success}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className={styles.successIcon}><FiCheck /></div>
            <h3 className="text-title-large">Successfully Joined!</h3>
            <p className="text-body-large">Redirecting to your section...</p>
          </motion.div>
        )}
        
        <div className={styles.hint}>
          <p className="text-body-medium">Ask your teacher for the section code</p>
        </div>
      </motion.div>
    </div>
  );
};

export default JoinSection;