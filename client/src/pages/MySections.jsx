import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchSections } from '../store/slices/sectionSlice';
import { loadUser } from '../store/slices/authSlice';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBookOpen, FiUsers, FiFileText, FiMessageSquare, FiArrowRight } from 'react-icons/fi';
import styles from './MySections.module.css';

const MySections = () => {
  const dispatch = useDispatch();
  const { items: sections, loading } = useSelector(state => state.sections);
  const { user } = useSelector(state => state.auth);

  useEffect(() => {
    dispatch(fetchSections());
  }, [dispatch]);

  const enrolledIds = user?.enrolledSections?.map(s => typeof s === 'string' ? s : s._id) || [];
  const enrolledSections = sections.filter(s => enrolledIds.includes(s._id));

  return (
    <div className={styles.container}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className={styles.header}>
          <div>
            <h2>My Sections</h2>
            <p className={styles.subtitle}>Your enrolled courses</p>
          </div>
          <Link to="/sections/browse" className={styles.browseBtn}>
            <FiBookOpen /> Browse More
          </Link>
        </div>

        {loading ? (
          <div className={styles.loading}>Loading...</div>
        ) : enrolledSections.length === 0 ? (
          <div className={styles.empty}>
            <FiBookOpen size={64} />
            <h3>No sections enrolled</h3>
            <p>Browse and enroll in courses to get started</p>
            <Link to="/sections/browse" className={styles.button}>Browse Sections</Link>
          </div>
        ) : (
          <div className={styles.sectionGrid}>
            {enrolledSections.map((section, idx) => (
              <motion.div 
                key={section._id}
                className={styles.sectionCard}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className={styles.cardHeader}>
                  <div className={styles.sectionBadge}>{section.code?.slice(0, 2)}</div>
                  <span className={styles.semester}>Semester {section.semester}</span>
                </div>
                
                <h3>{section.name}</h3>
                <p className={styles.code}>{section.code}</p>
                
                <Link
                  to={section.teacher?._id ? `/teacher/profile/${section.teacher._id}` : `/section/${section._id}`}
                  className={styles.teacher}
                >
                  <div className={styles.teacherAvatar}>
                    {section.teacher?.name?.charAt(0) || 'T'}
                  </div>
                  <div>
                    <span className={styles.teacherLabel}>Instructor</span>
                    <span className={styles.teacherName}>{section.teacher?.name || 'TBA'}</span>
                  </div>
                </Link>

                <div className={styles.quickActions}>
                  <Link to={`/section/${section._id}`} className={styles.actionBtn}>
                    <FiFileText /> Content
                  </Link>
                  <Link to={`/section/${section._id}`} className={styles.actionBtn}>
                    <FiMessageSquare /> Messages
                  </Link>
                </div>

                <Link to={`/section/${section._id}`} className={styles.viewBtn}>
                  View Section <FiArrowRight />
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default MySections;
