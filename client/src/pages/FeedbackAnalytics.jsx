import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { FaSmile, FaMeh, FaFrown, FaTired, FaQuestionCircle, FaChartLine, FaUsers, FaChartBar } from 'react-icons/fa';
import { motion } from 'framer-motion';
import styles from './FeedbackAnalytics.module.css';

const API_BASE = '/api';

const FeedbackAnalytics = () => {
  const [sections, setSections] = useState([]);
  const [selected, setSelected] = useState('');
  const [moodData, setMoodData] = useState(null);
  const [feedbackData, setFeedbackData] = useState(null);
  const [loading, setLoading] = useState(false);
  const { token } = useSelector(state => state.auth);

  useEffect(() => {
    if (token) {
      axios.get(`${API_BASE}/sections`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => setSections(res.data)).catch(console.error);
    }
  }, [token]);

  useEffect(() => {
    if (selected && token) {
      setLoading(true);
      Promise.all([
        axios.get(`${API_BASE}/feedback/mood/${selected}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_BASE}/feedback/section/${selected}`, {
          headers: { Authorization: `Bearer ${token}` }
        }).catch(() => ({ data: null }))
      ]).then(([moodRes, feedbackRes]) => {
        setMoodData(moodRes.data);
        setFeedbackData(feedbackRes.data);
        setLoading(false);
      }).catch(err => {
        console.error(err);
        setLoading(false);
      });
    }
  }, [selected, token]);

  const getMoodConfig = (mood) => {
    const configs = {
      happy: { icon: FaSmile, label: 'Happy', color: '#22c55e', bg: 'rgba(34, 197, 94, 0.15)' },
      neutral: { icon: FaMeh, label: 'Neutral', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' },
      stressed: { icon: FaFrown, label: 'Stressed', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)' },
      tired: { icon: FaTired, label: 'Tired', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.15)' },
      confused: { icon: FaQuestionCircle, label: 'Confused', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.15)' }
    };
    return configs[mood] || configs.neutral;
  };

  const getTotalResponses = () => {
    if (!moodData) return 0;
    return moodData.reduce((sum, m) => sum + m.count, 0);
  };

  const getPercentage = (count) => {
    const total = getTotalResponses();
    return total > 0 ? Math.round((count / total) * 100) : 0;
  };

  return (
    <div className={styles.container}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className={styles.header}>
          <h2 className="text-display-medium"><FiBarChart2 /> Class Feedback & Mood Analytics</h2>
          <p className="text-body-large">Monitor student wellbeing and gather insights for better teaching</p>
        </div>

        <div className={styles.controls}>
          <select 
            value={selected} 
            onChange={e => setSelected(e.target.value)} 
            className={styles.select}
          >
            <option value="">Select Section</option>
            {sections.map(s => (
              <option key={s._id} value={s._id}>{s.code} - {s.name}</option>
            ))}
          </select>
        </div>

        {loading && <div className={styles.loading}>Loading analytics...</div>}

        {moodData && moodData.length > 0 && (
          <div className={styles.section}>
            <h3 className="text-headline-medium"><FaChartBar /> Mood Distribution</h3>
            <div className={styles.summaryCard}>
              <div className={styles.summaryStat}>
                <span className={`${styles.summaryValue} text-headline-medium`}>{getTotalResponses()}</span>
                <span className={`${styles.summaryLabel} text-caption`}>Total Responses</span>
              </div>
            </div>
            
            <div className={styles.moodGrid}>
              {moodData.map((m, index) => {
                const config = getMoodConfig(m._id);
                const percentage = getPercentage(m.count);
                return (
                  <motion.div 
                    key={m._id} 
                    className={styles.moodCard}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    style={{ borderLeftColor: config.color }}
                  >
                    <div className={styles.moodHeader}>
                      <span className={styles.emoji}><config.icon size={24} color={config.color} /></span>
                      <span className={styles.moodLabel} style={{ color: config.color }}>{config.label}</span>
                    </div>
                    <div className={styles.moodCount}>
                      <span className={styles.count}>{m.count}</span>
                      <span className={styles.label}>students</span>
                    </div>
                    <div className={styles.progressBar}>
                      <div 
                        className={styles.progressFill} 
                        style={{ 
                          width: `${percentage}%`,
                          background: `linear-gradient(90deg, ${config.color}, ${config.color}aa)`
                        }} 
                      />
                    </div>
                    <span className={styles.percentage}>{percentage}%</span>
                  </motion.div>
                );
              })}
            </div>

            <div className={styles.visualChart}>
              <h4 className="text-title-medium">Visual Distribution</h4>
              <div className={styles.chartBars}>
                {moodData.map((m, index) => {
                  const config = getMoodConfig(m._id);
                  const percentage = getPercentage(m.count);
                  return (
                    <div key={m._id} className={styles.chartBar}>
                      <div 
                        className={styles.bar} 
                        style={{ 
                          height: `${percentage}%`,
                          background: config.color
                        }}
                      />
                      <span className={styles.barLabel}>{config.emoji}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {moodData && moodData.length === 0 && (
          <div className={styles.empty}>
            <FiSmile />
            <h4 className="text-headline-medium">No feedback data yet</h4>
            <p className="text-body-large">Students haven't submitted any mood checks for this section yet.</p>
          </div>
        )}

        {selected && !loading && !moodData && (
          <div className={styles.empty}>
            <FiTrendingUp />
            <h4 className="text-headline-medium">Select a section to view analytics</h4>
            <p className="text-body-large">Choose a section from the dropdown above to see mood distribution and feedback.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default FeedbackAnalytics;