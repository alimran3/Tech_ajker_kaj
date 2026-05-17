import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { FiUpload, FiBell, FiBookOpen } from 'react-icons/fi';
const API_BASE = '/api';
import ContentUpload from '../components/common/upload/ContentUpload';
import styles from './TeacherUpload.module.css';

const TeacherUpload = () => {
  const [sections, setSections] = useState([]);
  const [selected, setSelected] = useState('');
  const [activeTab, setActiveTab] = useState('material');
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementMessage, setAnnouncementMessage] = useState('');
  const [announcementPriority, setAnnouncementPriority] = useState('normal');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { token, user } = useSelector(state => state.auth);

  useEffect(() => {
    if (token) {
      axios.get(`${API_BASE}/sections`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => setSections(res.data)).catch(err => setError('Failed to load sections'));
    }
  }, [token]);

  const handleAnnouncementSubmit = async (e) => {
    e.preventDefault();
    if (!selected || !announcementTitle || !announcementMessage) {
      setError('Please fill in all fields');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await axios.post(`${API_BASE}/announcements`, {
        section: selected,
        title: announcementTitle,
        message: announcementMessage,
        priority: announcementPriority
      }, { headers: { Authorization: `Bearer ${token}` } });
      setSuccess('Announcement posted successfully!');
      setAnnouncementTitle('');
      setAnnouncementMessage('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post announcement');
    }
    setSubmitting(false);
  };

  const handleSectionChange = (e) => {
    setSelected(e.target.value);
    setError('');
    setSuccess('');
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <FiUpload style={{ color: 'var(--primary)' }} size={28} />
        <h2>Upload Content & Announcements</h2>
      </div>

      {error && <div className="glass-card" style={{ background: 'var(--error)', color: 'white', marginBottom: 16 }}>{error}</div>}
      {success && <div className="glass-card" style={{ background: 'var(--success)', color: 'white', marginBottom: 16 }}>{success}</div>}

      <div className="glass-card">
        <h4><FiBookOpen /> Select Section</h4>
        <select
          value={selected}
          onChange={handleSectionChange}
          className={styles.select}
          style={{ width: '100%', marginTop: 8 }}
        >
          <option value="">Choose a section...</option>
          {sections.length === 0 ? (
            <option disabled>No sections found. Create a section first.</option>
          ) : (
            sections.map(s => (
              <option key={s._id} value={s._id}>{s.code} - {s.name}</option>
            ))
          )}
        </select>
      </div>

      {!selected ? (
        <div className="glass-card" style={{ textAlign: 'center', marginTop: 20 }}>
          <FiBookOpen size={48} style={{ opacity: 0.5 }} />
          <p>Select a section to upload content or post announcements</p>
        </div>
      ) : (
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === 'material' ? styles.activeTab : ''}`}
            onClick={() => { setActiveTab('material'); setError(''); setSuccess(''); }}
          >
            <FiUpload /> Learning Material
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'announcement' ? styles.activeTab : ''}`}
            onClick={() => { setActiveTab('announcement'); setError(''); setSuccess(''); }}
          >
            <FiBell /> Announcement
          </button>
        </div>
      )}

      {selected && activeTab === 'material' && <ContentUpload sectionId={selected} />}

      {selected && activeTab === 'announcement' && (
        <div className="glass-card">
          <h4><FiBell /> Post Announcement</h4>
          <form onSubmit={handleAnnouncementSubmit}>
            <input
              className={styles.input}
              placeholder="Announcement Title"
              value={announcementTitle}
              onChange={e => setAnnouncementTitle(e.target.value)}
              required
            />
            <textarea
              className={styles.textarea}
              placeholder="Message for your students..."
              value={announcementMessage}
              onChange={e => setAnnouncementMessage(e.target.value)}
              rows={4}
              required
            />
            <select
              className={styles.select}
              value={announcementPriority}
              onChange={e => setAnnouncementPriority(e.target.value)}
            >
              <option value="normal">Normal Priority</option>
              <option value="important">Important</option>
              <option value="urgent">Urgent</option>
            </select>
            <button type="submit" className={styles.button} disabled={submitting}>
              {submitting ? 'Posting...' : 'Post Announcement'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default TeacherUpload;