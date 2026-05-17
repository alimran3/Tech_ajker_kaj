import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { motion } from 'framer-motion';
import { FiSearch, FiUsers, FiCheck, FiX, FiMessageSquare, FiTarget } from 'react-icons/fi';
import styles from './MentorMatch.module.css';

const MentorMatch = () => {
  const [suggestions, setSuggestions] = useState([]);
  const [requests, setRequests] = useState({ incoming: [], outgoing: [], active: [] });
  const [loading, setLoading] = useState(true);
  const { token, user } = useSelector(state => state.auth);

  useEffect(() => {
    fetchData();
  }, [token, user.role]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [suggestRes, reqRes] = await Promise.all([
        api.get('/mentor/suggestions'),
        api.get('/mentor/requests')
      ]);
      setSuggestions(suggestRes.data);
      setRequests(reqRes.data);
    } catch (err) {
      console.error('Failed to fetch mentors:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRequest = async (teacherId) => {
    try {
      await api.post('/mentor/request', { teacherId });
      alert('Mentorship request sent!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send request');
    }
  };

  const handleResponse = async (matchId, accept) => {
    try {
      await api.put(`/mentor/respond/${matchId}`, { accept });
      fetchData();
    } catch (err) {
      alert('Failed to respond');
    }
  };

  const handleEnd = async (matchId) => {
    if (!confirm('End this mentorship?')) return;
    try {
      await api.put(`/mentor/end/${matchId}`);
      fetchData();
    } catch (err) {
      alert('Failed to end mentorship');
    }
  };

  const getRequestStatus = (teacherId) => {
    const req = requests.outgoing.find(r => r.teacher?._id === teacherId);
    return req?.status || null;
  };

  const activeMentorships = user.role === 'student' 
    ? requests.active.filter(r => r.teacher)
    : requests.active.filter(r => r.student);

  if (loading) {
    return <div className={styles.container}><p className="text-body-large">Loading...</p></div>;
  }

  return (
    <div className={styles.container}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className={styles.header}>
          <h2 className="text-headline-medium"><FiUsers /> Mentor Match</h2>
          <p className="text-body-large">Connect with mentors who can guide your learning journey</p>
        </div>

        {activeMentorships.length > 0 && (
          <div className={styles.section}>
            <h3 className="text-title-large"><FiCheck /> Your Active Mentorships</h3>
            <div className={styles.activeGrid}>
              {activeMentorships.map(match => (
                <div key={match._id} className={styles.activeCard}>
                  <div className={styles.mentorAvatar}>
                    {(user.role === 'student' ? match.teacher : match.student)?.name?.charAt(0) || '?'}
                  </div>
                  <div className={styles.mentorInfo}>
                    {user.role === 'student' && match.teacher?._id ? (
                      <Link to={`/teacher/profile/${match.teacher._id}`} className="text-title-large">
                        {match.teacher.name}
                      </Link>
                    ) : (
                      <h4 className="text-title-large">{(user.role === 'student' ? match.teacher : match.student)?.name}</h4>
                    )}
                    <p className="text-body-medium">{user.role === 'student' ? match.teacher?.subjects?.join(', ') : 'Student'}</p>
                    {match.responseMessage && <small className="text-caption">"{match.responseMessage}"</small>}
                  </div>
                  <button onClick={() => handleEnd(match._id)} className={`${styles.endBtn} text-label-medium`}>End</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {user.role === 'teacher' && requests.incoming.length > 0 && (
          <div className={styles.section}>
            <h3 className="text-title-large"><FiMessageSquare /> Incoming Requests</h3>
            <div className={styles.requestList}>
              {requests.incoming.map(req => (
                <div key={req._id} className={styles.requestCard}>
                  <div className={styles.requestInfo}>
                    <strong className="text-title-large">{req.student?.name}</strong>
                    <span className="text-body-medium">{req.student?.email}</span>
                    {req.message && <p className={`${styles.requestMsg} text-caption`}>"{req.message}"</p>}
                  </div>
                  <div className={styles.requestActions}>
                    <button onClick={() => handleResponse(req._id, true)} className={`${styles.acceptBtn} text-label-medium`}>
                      <FiCheck /> Accept
                    </button>
                    <button onClick={() => handleResponse(req._id, false)} className={`${styles.rejectBtn} text-label-medium`}>
                      <FiX /> Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={styles.section}>
          <h3 className="text-title-large"><FiTarget /> Suggested Mentors</h3>
          {suggestions.length === 0 ? (
            <div className={styles.empty}>
              <p className="text-body-large">No mentors available at this time. Check back later!</p>
            </div>
          ) : (
            <div className={styles.suggestionGrid}>
              {suggestions.map(s => (
                <motion.div 
                  key={s.teacher._id} 
                  className={styles.suggestionCard}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className={styles.cardHeader}>
                    <div className={styles.suggAvatar}>
                      {s.teacher.name?.charAt(0)}
                    </div>
                    <div className={styles.suggInfo}>
                      <Link to={`/teacher/profile/${s.teacher._id}`} className="text-title-large">
                        {s.teacher.name}
                      </Link>
                      {s.teacher.designation && <span className="text-body-medium">{s.teacher.designation}</span>}
                    </div>
                    {s.teacher.rating > 0 && (
                      <div className={styles.rating}>
                        <span>★</span> {s.teacher.rating.toFixed(1)}
                      </div>
                    )}
                  </div>
                  
                  {s.teacher.subjects?.length > 0 && (
                    <div className={styles.subjects}>
                      {s.teacher.subjects.slice(0, 3).map((subj, i) => (
                        <span key={i} className={`${styles.subjectTag} text-caption`}>{subj}</span>
                      ))}
                    </div>
                  )}
                  
                  {s.matchReasons?.length > 0 && (
                    <div className={styles.matchReasons}>
                      {s.matchReasons.map((reason, i) => (
                        <span key={i} className={`${styles.reason} text-caption`}>{reason}</span>
                      ))}
                    </div>
                  )}
                  
                  {s.matchScore > 0 && (
                    <div className={styles.matchScore}>
                      <span className="text-caption">Match Score: {Math.min(s.matchScore, 100)}%</span>
                    </div>
                  )}
                  
                  {user.role === 'student' && (
                    <div className={styles.cardActions}>
                      {getRequestStatus(s.teacher._id) === 'pending' && (
                        <span className={`${styles.pendingTag} text-label-medium`}>Request Pending</span>
                      )}
                      {getRequestStatus(s.teacher._id) === 'accepted' && (
                        <span className={`${styles.acceptedTag} text-label-medium`}>Connected</span>
                      )}
                      {!getRequestStatus(s.teacher._id) && (
                        <button onClick={() => handleRequest(s.teacher._id)} className={`${styles.requestBtn} text-label-medium`}>
                          <FiMessageSquare /> Request Mentorship
                        </button>
                      )}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default MentorMatch;