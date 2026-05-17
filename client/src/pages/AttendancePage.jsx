import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { FiCheck, FiX, FiUsers, FiCalendar, FiBookOpen, FiSave, FiClock, FiDownload, FiAlertCircle } from 'react-icons/fi';
import { motion } from 'framer-motion';
import styles from './AttendancePage.module.css';

const API_BASE = '/api';

const AttendancePage = () => {
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState('');
  const [sectionData, setSectionData] = useState(null);
  const [students, setStudents] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [pastAttendance, setPastAttendance] = useState([]);
  const [weekDate, setWeekDate] = useState(new Date().toISOString().split('T')[0]);
  const [submitError, setSubmitError] = useState('');
  const { token, user } = useSelector(state => state.auth);

  useEffect(() => {
    if (token) {
      axios.get(`${API_BASE}/sections`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        setSections(res.data);
      }).catch(err => {
        console.error('Failed to fetch sections:', err);
      });
    }
  }, [token]);

  useEffect(() => {
    if (selectedSection && sections.length > 0) {
      const section = sections.find(s => s._id === selectedSection);
      setSectionData(section);
      
      if (section?.students && section.students.length > 0) {
        setStudents(section.students);
      } else {
        setStudents([]);
      }
      
      setRecords({});
      setSubmitted(false);
      setSubmitError('');

      axios.get(`${API_BASE}/attendance/section/${selectedSection}`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        setPastAttendance(res.data || []);
      }).catch(err => {
        console.error('Failed to fetch attendance:', err);
        setPastAttendance([]);
      });
    } else {
      setStudents([]);
      setSectionData(null);
    }
  }, [selectedSection, sections, token]);

  const getStats = () => {
    const present = Object.values(records).filter(r => r === 'present').length;
    const absent = Object.values(records).filter(r => r === 'absent').length;
    const late = Object.values(records).filter(r => r === 'late').length;
    const total = students.length;
    return { present, absent, late, total, marked: present + absent + late };
  };

  const handleToggle = (studentId, status) => {
    setRecords(prev => {
      if (prev[studentId] === status) {
        const { [studentId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [studentId]: status };
    });
  };

  const markAllPresent = () => {
    const allPresent = {};
    students.forEach(s => { allPresent[s._id] = 'present'; });
    setRecords(allPresent);
  };

  const markAll = (status) => {
    const all = {};
    students.forEach(s => { all[s._id] = status; });
    setRecords(all);
  };

  const clearAll = () => {
    setRecords({});
  };

  const loadPastAttendance = (attendanceRecord) => {
    const recordMap = {};
    attendanceRecord.records.forEach(r => {
      recordMap[r.student._id || r.student] = r.status;
    });
    setRecords(recordMap);
    setDate(new Date(attendanceRecord.date).toISOString().split('T')[0]);
  };

  const submitAttendance = async () => {
    if (!selectedSection) {
      setSubmitError('Please select a section');
      return;
    }
    if (students.length === 0) {
      setSubmitError('No students in this section');
      return;
    }
    if (Object.keys(records).length === 0) {
      setSubmitError('Please mark at least one student attendance');
      return;
    }

    setLoading(true);
    setSubmitError('');
    
    const recordsArray = Object.entries(records).map(([studentId, status]) => ({ 
      student: studentId, 
      status 
    }));

    try {
      await axios.post(`${API_BASE}/attendance`, {
        section: selectedSection,
        date,
        records: recordsArray
      }, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      
      setSubmitted(true);
      setRecords({});

      const updated = await axios.get(`${API_BASE}/attendance/section/${selectedSection}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPastAttendance(updated.data || []);
      
    } catch (err) {
      console.error('Submit error:', err);
      setSubmitError(err.response?.data?.message || 'Failed to submit attendance');
    } finally {
      setLoading(false);
    }
  };

  const downloadWeeklyAttendance = async () => {
    if (!selectedSection) return;

    try {
      const response = await axios.get(
        `${API_BASE}/attendance/download/${selectedSection}?date=${weekDate}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `attendance_${sectionData?.code || 'section'}_${weekDate}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
      const errorMsg = err.response?.data?.message || 'Failed to download attendance sheet';
      alert(errorMsg);
    }
  };

  const stats = getStats();
  const sectionStudents = sectionData?.students || [];

  return (
    <div className={styles.container}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className={styles.header}>
          <FiUsers size={28} />
          <h2 className="text-headline-medium">Attendance Management</h2>
        </div>

        <div className={styles.card}>
          <div className={styles.controls}>
            <div className={styles.selectGroup}>
              <label><FiBookOpen /> Section</label>
              <select
                value={selectedSection}
                onChange={e => setSelectedSection(e.target.value)}
                className={styles.select}
              >
                <option value="">Select Section</option>
                {sections.map(s => (
                  <option key={s._id} value={s._id}>
                    {s.code} - {s.name} ({s.students?.length || 0} students)
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.selectGroup}>
              <label><FiCalendar /> Date</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className={styles.dateInput}
              />
            </div>
          </div>

          {selectedSection && (
            <div className={styles.actions}>
              <button className={styles.actionBtn} onClick={markAllPresent}>
                <FiCheck /> All Present
              </button>
              <button className={styles.actionBtn} onClick={() => markAll('absent')}>
                <FiX /> All Absent
              </button>
              <button className={styles.actionBtn} onClick={clearAll}>
                Clear
              </button>
              <div className={styles.downloadGroup}>
                <label>Week starting:</label>
                <input
                  type="date"
                  value={weekDate}
                  onChange={e => setWeekDate(e.target.value)}
                  className={styles.dateInput}
                />
                <button 
                  className={`${styles.actionBtn} ${styles.downloadBtn}`} 
                  onClick={downloadWeeklyAttendance}
                  title="Download weekly attendance as CSV"
                >
                  <FiDownload /> Download Sheet
                </button>
              </div>
            </div>
          )}
        </div>

        {submitError && (
          <div className={styles.errorBanner}>
            <FiAlertCircle /> {submitError}
          </div>
        )}

        {selectedSection && (
          <motion.div
            className={styles.attendanceCard}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className={styles.statsRow}>
              <div className={styles.stat}>
                <span className="text-title-large">{stats.marked}</span>
                <span className="text-caption text-muted">Marked</span>
              </div>
              <div className={`${styles.stat} ${styles.present}`}>
                <span className="text-title-large">{stats.present}</span>
                <span className="text-caption text-muted">Present</span>
              </div>
              <div className={`${styles.stat} ${styles.late}`}>
                <span className="text-title-large">{stats.late}</span>
                <span className="text-caption text-muted">Late</span>
              </div>
              <div className={`${styles.stat} ${styles.absent}`}>
                <span className="text-title-large">{stats.absent}</span>
                <span className="text-caption text-muted">Absent</span>
              </div>
              <div className={styles.stat}>
                <span className="text-title-large">{stats.total - stats.marked}</span>
                <span className="text-caption text-muted">Unmarked</span>
              </div>
            </div>

            {sectionStudents.length === 0 ? (
              <div className={styles.empty}>
                <FiUsers size={48} />
                <p className="text-body-large">No students enrolled in this section</p>
              </div>
            ) : (
              <div className={styles.studentList}>
                {sectionStudents.map((student, idx) => (
                  <motion.div
                    key={student._id}
                    className={styles.studentRow}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                  >
                    <div className={styles.studentInfo}>
                      <div className={styles.avatar}>
                        {student.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-title-large">{student.name}</div>
                        <div className="text-body-medium">{student.email}</div>
                      </div>
                    </div>

                    <div className={styles.statusButtons}>
                      <button
                        className={`${styles.statusBtn} ${records[student._id] === 'present' ? styles.presentActive : ''}`}
                        onClick={() => handleToggle(student._id, 'present')}
                      >
                        <FiCheck /> Present
                      </button>
                      <button
                        className={`${styles.statusBtn} ${records[student._id] === 'late' ? styles.lateActive : ''}`}
                        onClick={() => handleToggle(student._id, 'late')}
                      >
                        <FiClock /> Late
                      </button>
                      <button
                        className={`${styles.statusBtn} ${records[student._id] === 'absent' ? styles.absentActive : ''}`}
                        onClick={() => handleToggle(student._id, 'absent')}
                      >
                        <FiX /> Absent
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            <div className={styles.submitSection}>
              <button
                className={styles.submitBtn}
                onClick={submitAttendance}
                disabled={loading || stats.marked === 0}
              >
                <FiSave /> 
                {loading ? 'Saving...' : submitted ? 'Saved!' : 'Submit Attendance'}
              </button>
              {submitted && (
                <span className="text-body-medium text-success">Attendance saved successfully!</span>
              )}
            </div>
          </motion.div>
        )}

        {selectedSection && pastAttendance.length > 0 && (
          <div className={styles.historySection}>
            <h3 className="text-title-large">Attendance History</h3>
            <p className="text-body-large">Click on a date to load that attendance</p>
            <div className={styles.historyList}>
              {pastAttendance.map((record) => (
                <div 
                  key={record._id} 
                  className={styles.historyItem} 
                  onClick={() => loadPastAttendance(record)}
                >
                  <div className={styles.historyDate}>
                    <FiCalendar />
                    {new Date(record.date).toLocaleDateString('en-US', { 
                      weekday: 'short', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </div>
                  <div className={styles.historyStats}>
                    <span className="text-body-medium text-success">
                      {record.records.filter(r => r.status === 'present').length} P
                    </span>
                    <span className="text-body-medium text-warning">
                      {record.records.filter(r => r.status === 'late').length} L
                    </span>
                    <span className="text-body-medium text-error">
                      {record.records.filter(r => r.status === 'absent').length} A
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default AttendancePage;