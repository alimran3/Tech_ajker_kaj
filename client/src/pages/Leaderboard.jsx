import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../utils/api';
import { motion } from 'framer-motion';
import { FiAward, FiTrendingUp, FiStar } from 'react-icons/fi';
import { FaTrophy } from 'react-icons/fa';
import styles from './Leaderboard.module.css';

const Leaderboard = () => {
  const [leaders, setLeaders] = useState([]);
  const [badges, setBadges] = useState([]);
  const [userRank, setUserRank] = useState(null);
  const [userPoints, setUserPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const { token, user } = useSelector(state => state.auth);

  useEffect(() => {
    if (token) {
      Promise.all([
        api.get('/gamification/leaderboard'),
        api.get('/gamification/my-badges').catch(() => ({ data: [] }))
      ]).then(([leaderRes, badgeRes]) => {
        setLeaders(leaderRes.data.leaders || []);
        setUserRank(leaderRes.data.userRank);
        setUserPoints(leaderRes.data.userPoints || user?.points || 0);
        setBadges(badgeRes.data);
        setLoading(false);
      }).catch(err => {
        console.error(err);
        setLoading(false);
      });
    }
  }, [token, user]);

  const getMedalEmoji = (index) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return null;
  };

  const getRankColor = (index) => {
    if (index === 0) return styles.gold;
    if (index === 1) return styles.silver;
    if (index === 2) return styles.bronze;
    return '';
  };

  if (loading) {
    return <div className={styles.container}><p className="text-body-large">Loading...</p></div>;
  }

  return (
    <div className={styles.container}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className={styles.header}>
          <h2 className="text-headline-medium"><FiStar /> Leaderboard</h2>
          <p className="text-body-large">Top performers in your learning community</p>
        </div>

        {userRank && (
          <div className={styles.userRankCard}>
            <p className="text-caption">Your Rank</p>
            <div className="text-display-small">#{userRank}</div>
            <p className="text-body-medium">{userPoints} points</p>
          </div>
        )}

        <div className={styles.section}>
          <h3 className="text-title-large"><FiAward /> Top Learners</h3>
          {leaders.length === 0 ? (
            <div className={styles.empty}>
              <p className="text-body-large">No leaders yet. Start earning points!</p>
            </div>
          ) : (
            <div className={styles.list}>
              {leaders.map((leader, index) => (
                <motion.div 
                  key={leader._id} 
                  className={`${styles.row} ${index < 3 ? styles.topThree : ''}`}
                  initial={{ opacity: 0, x: -20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  transition={{ delay: index * 0.05 }}
                >
                  <span className={`${styles.rank} ${getRankColor(index)}`}>
                    #{index + 1}
                  </span>
                  <div className={styles.avatar}>
                    {leader.profilePhoto ? (
                      <img src={leader.profilePhoto} alt={leader.name} />
                    ) : (
                      leader.name?.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className={styles.info}>
                    <strong className="text-title-large">{leader.name}</strong>
                    <span className="text-body-medium">{leader.points || 0} pts</span>
                  </div>
                  {index < 3 && (
                    <span className={styles.medal}>{getMedalEmoji(index)}</span>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {badges.length > 0 && (
          <div className={styles.badgeSection}>
            <h3 className="text-title-large"><FiAward /> Available Badges</h3>
            <div className={styles.badgeGrid}>
              {badges.map((badge, i) => (
                <div key={i} className={`${styles.badgeCard} ${!badge.unlocked ? styles.locked : ''}`}>
                  <span className={styles.badgeIcon}>{badge.icon || <FaTrophy />}</span>
                  <span className="text-title-medium">{badge.name}</span>
                  <small className="text-caption">{badge.description || 'Earn this badge!'}</small>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Leaderboard;