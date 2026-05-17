import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaSmile, FaMeh, FaFrown, FaTired, FaQuestionCircle } from 'react-icons/fa';
import styles from './MoodCheck.module.css';

const moods = [
  { icon: FaSmile, label: 'Happy', value: 'happy' },
  { icon: FaMeh, label: 'Neutral', value: 'neutral' },
  { icon: FaFrown, label: 'Stressed', value: 'stressed' },
  { icon: FaTired, label: 'Tired', value: 'tired' },
  { icon: FaQuestionCircle, label: 'Confused', value: 'confused' }
];

const MoodCheck = ({ onMoodSelect }) => {
  const [selectedMood, setSelectedMood] = useState(null);

  return (
    <div className="card surface-elevated" style={{ padding: '16px', textAlign: 'center' }}>
      <h4 className="text-headline-medium">How are you feeling today?</h4>
      <div className={styles.moodRow}>
        {moods.map(mood => (
          <motion.button
            key={mood.value}
            className={`btn ${styles.moodBtn} ${selectedMood === mood.value ? styles.selected : ''}`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setSelectedMood(mood.value);
              onMoodSelect(mood.value);
            }}
          >
            <span className={styles.emoji}><mood.icon size={20} /></span>
            <small>{mood.label}</small>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default MoodCheck;