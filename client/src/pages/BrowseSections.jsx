import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllSections, enrollSection } from '../store/slices/sectionSlice';
import { loadUser } from '../store/slices/authSlice';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBookOpen, FiUsers, FiSearch, FiFilter, FiCheck, FiUser, FiArrowRight } from 'react-icons/fi';
import api from '../utils/api';
import styles from './BrowseSections.module.css';

const BrowseSections = () => {
  const dispatch = useDispatch();
  const { items: allSections, loading } = useSelector(state => state.sections);
  const { user } = useSelector(state => state.auth);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [enrolling, setEnrolling] = useState(null);

  useEffect(() => {
    dispatch(fetchAllSections());
  }, [dispatch]);

  const filteredSections = allSections.filter(s => {
    const matchesSearch = s.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         s.code?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = !filterDept || s.department?.toLowerCase().includes(filterDept.toLowerCase());
    return matchesSearch && matchesDept;
  });

  const departments = [...new Set(allSections.map(s => s.department).filter(Boolean))];

  const handleEnroll = async (sectionId) => {
    setEnrolling(sectionId);
    try {
      await dispatch(enrollSection(sectionId)).unwrap();
      dispatch(fetchAllSections()); // Refresh to update enrollment status
      alert('Enrollment request sent!');
    } catch (err) {
      alert(err || 'Failed to enroll');
    } finally {
      setEnrolling(null);
    }
  };

  return (
    <div className={styles.container}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className={styles.header}>
          <div>
            <h2 className="text-headline-medium">Browse Sections</h2>
            <p className="text-body-large">Find and enroll in courses that interest you</p>
          </div>
          <Link to="/section/all" className={styles.mySections}>
            <FiBookOpen /> My Sections
          </Link>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <FiSearch />
            <input 
              type="text" 
              placeholder="Search by name or code..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className={styles.filterGroup}>
            <FiFilter />
            <select value={filterDept} onChange={e => setFilterDept(e.target.value)}>
              <option value="">All Departments</option>
              {departments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className={styles.loading}>Loading sections...</div>
        ) : filteredSections.length === 0 ? (
          <div className={styles.empty}>
            <FiBookOpen size={64} />
            <h3 className="text-title-large">No sections found</h3>
            <p className="text-body-large">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className={styles.sectionGrid}>
            {filteredSections.map((section, idx) => {
              const isEnrolled = section.students?.includes(user?._id);
              const isPending = section.enrollmentRequests?.some(r => r.student === user?._id && r.status === 'pending');
              const isFull = (section.students?.length || 0) >= (section.maxCapacity || 40);
              
              return (
                <motion.div 
                  key={section._id}
                  className={styles.sectionCard}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <div className={styles.cardHeader}>
                    <div className={styles.sectionCode}>{section.code}</div>
                    {isEnrolled && <span className={styles.enrolledBadge}><FiCheck /> Enrolled</span>}
                    {isPending && !isEnrolled && <span className={styles.enrolledBadge} style={{ background: 'var(--md-warning-container)', color: '#000' }}>Pending</span>}
                  </div>
                  
                  <h3 className="text-title-large">{section.name}</h3>
                  {section.description && <p className="text-body-large">{section.description}</p>}
                  
                  <Link
                    to={section.teacher?._id ? `/teacher/profile/${section.teacher._id}` : '#'}
                    className={styles.teacherInfo}
                  >
                    <FiUser />
                    <div>
                      <span className="text-caption text-muted">Instructor</span>
                      <span className="text-body-large">{section.teacher?.name || 'TBA'}</span>
                    </div>
                  </Link>
                  
                  <div className={styles.cardMeta}>
                    <div className={styles.metaItem}>
                      <FiUsers />
                      <span>{section.students?.length || 0} / {section.maxCapacity || 40}</span>
                    </div>
                    <div className={styles.metaItem}>
                      <span>Semester {section.semester}</span>
                    </div>
                    {section.department && (
                      <div className={styles.metaItem}>
                        <span>{section.department}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className={styles.cardActions}>
                    {isEnrolled ? (
                      <Link to={`/section/${section._id}`} className={styles.viewBtn}>
                        View Section <FiArrowRight />
                      </Link>
                    ) : isPending ? (
                      <button className={styles.viewBtn} disabled style={{ opacity: 0.7 }}>
                        Waiting for Approval
                      </button>
                    ) : (
                      <button 
                        className={styles.enrollBtn}
                        onClick={() => handleEnroll(section._id)}
                        disabled={isFull || enrolling === section._id}
                      >
                        {enrolling === section._id ? 'Sending...' : isFull ? 'Full' : 'Request Enroll'}
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default BrowseSections;
