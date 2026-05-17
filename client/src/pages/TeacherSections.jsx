import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSections, createSection } from '../store/slices/sectionSlice';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiBookOpen, FiPlus, FiUsers, FiCalendar, FiChevronRight, FiSearch, FiX, FiEdit, FiTrash2, FiMoreVertical, FiUserCheck, FiUserX } from 'react-icons/fi';
import api from '../utils/api';
import styles from './TeacherSections.module.css';

const TeacherSections = () => {
  const dispatch = useDispatch();
  const { items: sections, loading } = useSelector(state => state.sections);
  const { user } = useSelector(state => state.auth);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSemester, setFilterSemester] = useState('');
  const [newSection, setNewSection] = useState({ 
    name: '', 
    code: '', 
    department: user?.department || '', 
    semester: 1, 
    maxCapacity: 40,
    description: ''
  });
  const [creating, setCreating] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [enrollmentRequests, setEnrollmentRequests] = useState([]);
  const [processing, setProcessing] = useState(null);

  useEffect(() => { 
    dispatch(fetchSections()); 
    fetchEnrollmentRequests();
  }, [dispatch]);

  const fetchEnrollmentRequests = async () => {
    try {
      const res = await api.get('/sections/requests');
      setEnrollmentRequests(res.data || []);
    } catch (err) {
      console.error('Failed to fetch requests:', err);
    }
  };

  const handleApprove = async (sectionId, studentId) => {
    setProcessing(`${sectionId}-${studentId}-approve`);
    try {
      await api.put(`/sections/${sectionId}/approve/${studentId}`);
      fetchEnrollmentRequests();
    } catch (err) {
      alert('Failed to approve');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (sectionId, studentId) => {
    setProcessing(`${sectionId}-${studentId}-reject`);
    try {
      await api.put(`/sections/${sectionId}/reject/${studentId}`);
      fetchEnrollmentRequests();
    } catch (err) {
      alert('Failed to reject');
    } finally {
      setProcessing(null);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const result = await dispatch(createSection(newSection)).unwrap();
      setGeneratedCode(result.joinCode || result.code);
      setShowCode(true);
      setShowForm(false);
      setNewSection({ name: '', code: '', department: user?.department || '', semester: 1, maxCapacity: 40, description: '' });
    } catch (err) {
      alert('Failed to create section');
    } finally {
      setCreating(false);
    }
  };

  const filteredSections = sections.filter(s => {
    const matchesSearch = s.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         s.code?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSemester = !filterSemester || s.semester === parseInt(filterSemester);
    return matchesSearch && matchesSemester;
  });

  const getTotalStudents = () => sections.reduce((sum, s) => sum + (s.students?.length || 0), 0);
  const getActiveSections = () => sections.filter(s => s.students?.length > 0).length;

  return (
    <div className={styles.container}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className={styles.header}>
          <div>
            <h2>My Sections</h2>
            <p className={styles.subtitle}>Manage your teaching sections and students</p>
          </div>
          <button className="neu-btn primary" onClick={() => setShowForm(true)}>
            <FiPlus /> Create Section
          </button>
        </div>

        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <FiBookOpen className={styles.statIcon} />
            <div>
              <span className={styles.statValue}>{sections.length}</span>
              <span className={styles.statLabel}>Total Sections</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <FiUsers className={styles.statIcon} />
            <div>
              <span className={styles.statValue}>{getTotalStudents()}</span>
              <span className={styles.statLabel}>Total Students</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <FiCalendar className={styles.statIcon} />
            <div>
              <span className={styles.statValue}>{getActiveSections()}</span>
              <span className={styles.statLabel}>Active Sections</span>
            </div>
          </div>
        </div>

        {enrollmentRequests.length > 0 && (
          <div className={styles.requestsSection}>
            <h3>Enrollment Requests</h3>
            <div className={styles.requestsList}>
              {enrollmentRequests.map(req => (
                <div key={req._id} className={styles.requestCard}>
                  <div className={styles.requestInfo}>
                    <div className={styles.requestAvatar}>
                      {req.student?.name?.charAt(0) || 'S'}
                    </div>
                    <div>
                      <div className={styles.requestName}>{req.student?.name || 'Student'}</div>
                      <div className={styles.requestMeta}>
                        wants to join {req.sectionName} ({req.sectionCode})
                      </div>
                    </div>
                  </div>
                  <div className={styles.requestActions}>
                    <button 
                      className={styles.approveBtn}
                      onClick={() => handleApprove(req.sectionId, req.student._id)}
                      disabled={processing === `${req.sectionId}-${req.student._id}-approve`}
                    >
                      <FiUserCheck /> Approve
                    </button>
                    <button 
                      className={styles.rejectBtn}
                      onClick={() => handleReject(req.sectionId, req.student._id)}
                      disabled={processing === `${req.sectionId}-${req.student._id}-reject`}
                    >
                      <FiUserX /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <FiSearch />
            <input 
              type="text" 
              placeholder="Search sections..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            value={filterSemester} 
            onChange={e => setFilterSemester(e.target.value)}
            className={styles.semesterFilter}
          >
            <option value="">All Semesters</option>
            {[1,2,3,4,5,6,7,8].map(s => (
              <option key={s} value={s}>Semester {s}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className={styles.loading}>Loading sections...</div>
        ) : filteredSections.length === 0 ? (
          <div className={styles.empty}>
            <FiBookOpen size={64} />
            <h3>No sections found</h3>
            <p>Create your first section to get started</p>
<button className={styles.button} onClick={() => setShowForm(true)}>
              <FiPlus /> Create Section
            </button>
          </div>
        ) : (
          <div className={styles.sectionGrid}>
            {filteredSections.map((section, idx) => (
              <motion.div 
                key={section._id}
                className={styles.sectionCard}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className={styles.sectionHeader}>
                  <div className={styles.sectionBadge}>{section.code?.slice(0, 2)}</div>
                  <div className={styles.sectionInfo}>
                    <h3>{section.name}</h3>
                    <p>{section.code}</p>
                  </div>
                </div>
                
                <div className={styles.sectionMeta}>
                  <div className={styles.metaItem}>
                    <FiUsers />
                    <span>{section.students?.length || 0} / {section.maxCapacity || 40}</span>
                    <span className={styles.metaLabel}>Students</span>
                  </div>
                  <div className={styles.metaItem}>
                    <FiCalendar />
                    <span>Semester {section.semester}</span>
                  </div>
                </div>

                <div className={styles.joinCodeDisplay}>
                  <span className={styles.codeLabel}>Join Code:</span>
                  <span className={styles.codeValue}>{section.joinCode || 'N/A'}</span>
                </div>

                <div className={styles.capacityBar}>
                  <div 
                    className={styles.capacityFill}
                    style={{ 
                      width: `${Math.min(((section.students?.length || 0) / (section.maxCapacity || 40)) * 100, 100)}%` 
                    }}
                  />
                </div>

                <div className={styles.sectionActions}>
                  <Link to={`/section/${section._id?.toString() || section._id}`} className={styles.viewBtn}>
                    View Details <FiChevronRight />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {showForm && (
          <motion.div 
            className={styles.modalOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowForm(false)}
          >
            <motion.div 
              className={styles.modal}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h3>Create New Section</h3>
                <button onClick={() => setShowForm(false)} className={styles.closeBtn}>
                  <FiX />
                </button>
              </div>
              
              <form onSubmit={handleCreate} className={styles.form}>
                <div className={styles.formGroup}>
                  <label>Section Name *</label>
                  <input 
                    placeholder="e.g. Introduction to Computer Science"
                    value={newSection.name} 
                    onChange={e => setNewSection({...newSection, name: e.target.value})} 
                    required
                  />
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>Code *</label>
                    <input 
                      placeholder="e.g. CS101"
                      value={newSection.code} 
                      onChange={e => setNewSection({...newSection, code: e.target.value.toUpperCase()})} 
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Department</label>
                    <input 
                      placeholder="e.g. Computer Science"
                      value={newSection.department} 
                      onChange={e => setNewSection({...newSection, department: e.target.value})}
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>Semester</label>
                    <select 
                      value={newSection.semester} 
                      onChange={e => setNewSection({...newSection, semester: Number(e.target.value)})}
                    >
                      {[1,2,3,4,5,6,7,8].map(s => (
                        <option key={s} value={s}>Semester {s}</option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Max Capacity</label>
                    <input 
                      type="number"
                      min={1}
                      max={500}
                      value={newSection.maxCapacity} 
                      onChange={e => setNewSection({...newSection, maxCapacity: Number(e.target.value)})}
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label>Description</label>
                  <textarea 
                    placeholder="Brief description of this section..."
                    value={newSection.description} 
                    onChange={e => setNewSection({...newSection, description: e.target.value})}
                    rows={3}
                  />
                </div>

                <div className={styles.formActions}>
                  <button type="button" className={styles.buttonSmall} onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                  <button type="submit" className={styles.button} disabled={creating}>
                    {creating ? 'Creating...' : 'Create Section'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {showCode && (
        <motion.div 
          className={styles.modalOverlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setShowCode(false)}
        >
          <motion.div 
            className={styles.modal}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={e => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <h3>Section Created!</h3>
              <button onClick={() => setShowCode(false)} className={styles.closeBtn}>
                <FiX />
              </button>
            </div>
            <div className={styles.codeDisplay}>
              <p>Share this code with your students to join:</p>
              <div className={styles.codeBox}>{generatedCode}</div>
              <p className={styles.codeHint}>Students will use this code to enroll in your section</p>
            </div>
            <div className={styles.formActions}>
              <button className="neu-btn primary" onClick={() => setShowCode(false)}>Done</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default TeacherSections;