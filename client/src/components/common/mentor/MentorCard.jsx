import React from 'react';
import { FiStar, FiUserPlus, FiCheck } from 'react-icons/fi';
import styles from './MentorCard.module.css';

const MentorCard = ({ mentor, onRequest, requestStatus }) => {
  const isPending = requestStatus === 'pending';
  const isAccepted = requestStatus === 'accepted';
  
  return (
    <div className="card surface-elevated" style={{ display: 'flex', gap: '16px', alignItems: 'center', padding: '16px' }}>
      <img src={mentor.profilePhoto || '/default-avatar.png'} alt="mentor" className={styles.avatar} />
      <div style={{ flex: 1 }}>
        <h4 className="text-title-medium">{mentor.name}</h4>
        <p className="text-body-medium">{mentor.designation || mentor.department} {mentor.subjects && `· ${mentor.subjects.join(', ')}`}</p>
        <div className={styles.rating}>
          <FiStar color="#FFD700" /> {mentor.rating || 4.5}
        </div>
      </div>
      {isAccepted ? (
        <span className="text-success"><FiCheck /> Accepted</span>
      ) : isPending ? (
        <span className="text-warning">Pending...</span>
      ) : (
        <button className="btn" onClick={() => onRequest(mentor._id)} disabled={isPending}>
          <FiUserPlus />
        </button>
      )}
    </div>
  );
};

export default MentorCard;