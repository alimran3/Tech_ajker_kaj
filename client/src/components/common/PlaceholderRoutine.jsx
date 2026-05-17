import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FiCalendar, FiClock, FiMapPin, FiUser, FiInfo } from 'react-icons/fi';
import LoadingSpinner from './LoadingSpinner';
import styles from './PlaceholderRoutine.module.css';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const RoutineMaker = () => {
  const [routine, setRoutine] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoutine = async () => {
      try {
        const res = await api.get('/sections/routine');
        setRoutine(res.data);
      } catch (err) {
        console.error('Failed to fetch routine:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoutine();
  }, []);

  const getDaySchedule = (day) => {
    return routine.filter(s => s.day.toLowerCase() === day.toLowerCase());
  };

  if (loading) return <LoadingSpinner variant="circular" />;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className="text-headline-medium"><FiCalendar /> My Routine</h1>
        <p className="text-body-medium">Your weekly academic schedule aggregated from all enrolled sections.</p>
      </div>

      <div className={styles.routineGrid}>
        {days.map(day => {
          const daySchedule = getDaySchedule(day);
          return (
            <div key={day} className={styles.dayColumn}>
              <h3 className={styles.dayTitle}>{day}</h3>
              <div className={styles.slots}>
                {daySchedule.length === 0 ? (
                  <div className={styles.emptySlot}>No classes</div>
                ) : (
                  daySchedule.map((slot, idx) => (
                    <div key={idx} className={styles.routineCard}>
                      <div className={styles.cardTop}>
                        <strong className="text-title-medium">{slot.sectionName}</strong>
                        <span className="text-label-medium">{slot.sectionCode}</span>
                      </div>
                      <div className={styles.cardDetail}>
                        <FiClock size={16} /> {slot.time}
                      </div>
                      <div className={styles.cardDetail}>
                        <FiMapPin size={16} /> Room: {slot.room || 'TBA'}
                      </div>
                      <div className={styles.cardDetail}>
                        <FiUser size={16} /> {slot.teacher}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.infoBox}>
        <FiInfo size={20} />
        <p className="text-body-medium">
          Routine is automatically generated. To change your schedule, please contact the respective section teachers.
        </p>
      </div>
    </div>
  );
};

export default RoutineMaker;