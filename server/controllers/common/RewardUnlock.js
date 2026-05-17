import React from 'react';
import { FiLock, FiUnlock } from 'react-icons/fi';

const RewardUnlock = ({ pointsRequired, userPoints, onUnlock, children }) => {
  const unlocked = userPoints >= pointsRequired;
  return (
    <div className="glass-card" style={{ textAlign: 'center', padding: '20px' }}>
      {unlocked ? (
        <>
          <FiUnlock size={30} color="var(--success)" />
          <p>Unlocked! Enjoy the premium content.</p>
          {children}
        </>
      ) : (
        <>
          <FiLock size={30} color="var(--text-muted)" />
          <p>Earn {pointsRequired - userPoints} more points to unlock this content.</p>
          <button className="neu-btn primary" disabled>Locked</button>
        </>
      )}
    </div>
  );
};

export default RewardUnlock;