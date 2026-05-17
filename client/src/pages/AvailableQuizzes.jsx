import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../utils/api';
import { FiClock, FiList, FiArrowRight, FiAlertCircle } from 'react-icons/fi';
import { FaBook } from 'react-icons/fa';
import { motion } from 'framer-motion';
import styles from './AvailableQuizzes.module.css';

const AvailableQuizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useSelector(state => state.auth);

  useEffect(() => {
    if (token) {
      api.get('/quizzes/available')
        .then(res => { setQuizzes(res.data); setLoading(false); })
        .catch(err => { setError(err.response?.data?.message || err.message); setLoading(false); });
    }
  }, [token]);

  if (loading) return <div className={styles.loading}>Loading quizzes...</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <FiList size={24} style={{ color: 'var(--primary)' }} />
        <h2 className="text-display-medium">Available Quizzes</h2>
      </div>

      {error && (
        <div className={`${styles.errorBanner} text-body-medium`}>
          <FiAlertCircle size={16} /> {error}
        </div>
      )}

      {quizzes.length === 0 ? (
        <div className={styles.empty}>
          <FiAlertCircle size={48} />
          <h3 className="text-headline-medium">No quizzes available</h3>
          <p className="text-body-large">Join a section first — your teacher's quizzes will appear here.</p>
        </div>
      ) : (
        <div className={styles.quizList}>
          {quizzes.map((quiz, idx) => (
            <motion.div
              key={quiz._id}
              className={styles.quizCard}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <div className={styles.quizContent}>
                <h3 className="text-title-large">{quiz.title}</h3>
                <p className={`${styles.sectionName} text-body-medium`}>
                  <FaBook style={{ marginRight: 8 }} /> {quiz.section?.name || 'Unknown Section'}
                </p>
                <div className={styles.quizMeta}>
                  <span><FiList size={12} /> {quiz.questions?.length || 0} questions</span>
                  {quiz.timeLimit && (
                    <span><FiClock size={12} /> {quiz.timeLimit} min</span>
                  )}
                </div>
              </div>
              <Link to={`/quiz/${quiz._id}`} className={`${styles.startBtn} text-label-medium`}>
                Start <FiArrowRight size={14} />
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AvailableQuizzes;
