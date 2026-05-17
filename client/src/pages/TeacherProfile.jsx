import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiAward, FiBookOpen, FiClock, FiStar, FiUser } from 'react-icons/fi';
import api from '../utils/api';
import styles from './TeacherProfile.module.css';

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const TeacherProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const fetchTeacher = async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await api.get(`/profile/teacher/${id}`);
        if (active) setTeacher(data);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Unable to load teacher profile');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchTeacher();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <div className={styles.profile}><div className={styles.infoSection}><p className="text-body-large text-center">Loading profile...</p></div></div>;

  if (error || !teacher) {
    return (
      <div className={styles.profile}>
        <div className={styles.infoSection}>
          <h3 className="text-title-large">Profile unavailable</h3>
          <p className="text-body-large">{error || 'Teacher profile not found.'}</p>
          <Link to="/dashboard" className="btn secondary mt-lg">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.profile}>
      <button type="button" onClick={() => navigate(-1)} className="btn text mt-lg">
        <FiArrowLeft /> Back
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={styles.heroCard}
      >
        <div className={styles.heroContent}>
          <div className={styles.avatarSection}>
            <div className={styles.avatar}>
              {teacher.profilePhoto && teacher.profilePhoto !== 'default-avatar.png' ? (
                <img src={teacher.profilePhoto} alt={teacher.name} />
              ) : (
                teacher.name?.charAt(0).toUpperCase()
              )}
            </div>
            {teacher.isVerified && (
              <span className={styles.verifiedBadge} title="Verified teacher">
                <FiStar />
              </span>
            )}
          </div>

          <div className={styles.heroInfo}>
            <h1 className={styles.heroName}>{teacher.name}</h1>
            <div className={styles.heroMeta}>
              <span className={styles.roleTag}>
                <FiUser /> Teacher
              </span>
              {teacher.designation && <span className={styles.designation}>{teacher.designation}</span>}
            </div>
            {(teacher.department || teacher.institution) && (
              <p className={styles.heroDept}>
                <FiBookOpen /> {[teacher.department, teacher.institution].filter(Boolean).join(' - ')}
              </p>
            )}
          </div>
        </div>
      </motion.div>

      {teacher.bio && (
        <motion.div className={styles.bioCard} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <p className="text-body-large">"{teacher.bio}"</p>
        </motion.div>
      )}

      <motion.div
        className={styles.mainContent}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className={styles.viewMode}>
          <div className={styles.infoSection}>
            <h3 className="text-title-large"><FiAward /> Professional Info</h3>
            <div className={styles.infoGrid}>
              {teacher.designation && (
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Designation</span>
                  <span className={styles.infoValue}>{teacher.designation}</span>
                </div>
              )}
              {teacher.subjects?.length > 0 && (
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Subjects</span>
                  <div className={styles.tagList}>
                    {teacher.subjects.map((subject) => (
                      <span key={subject} className={styles.tag}>{subject}</span>
                    ))}
                  </div>
                </div>
              )}
              {teacher.qualifications?.length > 0 && (
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Qualifications</span>
                  <span className={styles.infoValue}>{teacher.qualifications.join(', ')}</span>
                </div>
              )}
              {teacher.rating > 0 && (
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Rating</span>
                  <span className={styles.infoValue}>{teacher.rating.toFixed(1)} / 5</span>
                </div>
              )}
            </div>
          </div>

          {teacher.availability?.length > 0 && (
            <div className={styles.infoSection}>
              <h3 className="text-title-large"><FiClock /> Availability</h3>
              <div className={styles.availabilityGrid}>
                {WEEK_DAYS.map((day) => {
                  const slots = teacher.availability.filter((slot) => slot.day === day);
                  return (
                    <div key={day} className={styles.availDay}>
                      <span className={styles.availDayLabel}>{day.substring(0, 3)}</span>
                      <div className={styles.availSlots}>
                        {slots.length > 0 ? slots.map((slot, index) => (
                          <span key={`${slot.startTime}-${index}`} className={styles.availSlot}>
                            {slot.startTime}-{slot.endTime}
                          </span>
                        )) : <span className={styles.availNone}>-</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default TeacherProfile;
