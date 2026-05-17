import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { loadUser } from '../store/slices/authSlice';
import api from '../utils/api';
import { motion } from 'framer-motion';
import { FiClock, FiMail, FiPhone, FiAward, FiBookOpen, FiVideo, FiUser, FiTarget, FiTrendingUp, FiStar } from 'react-icons/fi';
import { FaCrown, FaGraduationCap, FaSchool, FaTrophy } from 'react-icons/fa';
import styles from './Profile.module.css';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIME_SLOTS = [];
for (let h = 8; h <= 20; h++) {
  TIME_SLOTS.push(`${h.toString().padStart(2, '0')}:00`);
}

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [availability, setAvailability] = useState({});
  const [badges, setBadges] = useState([]);
  const dispatch = useDispatch();

  useEffect(() => {
    if (user) {
      setFormData({
        institution: user.institution || '',
        department: user.department || '',
        bio: user.bio || '',
        subjects: user.subjects?.join(', ') || '',
        interests: user.interests?.join(', ') || '',
        designation: user.designation || '',
        qualifications: (user.qualifications || []).join(', ') || '',
        phone: user.contact?.phone || '',
        officeHours: user.contact?.officeHours || '',
        introVideo: user.introVideo || '',
        year: user.year || '',
        careerGoals: user.careerGoals || '',
        learningStyle: user.learningStyle || ''
      });
      
      const availMap = {};
      (user.availability || []).forEach(slot => {
        if (!availMap[slot.day]) availMap[slot.day] = [];
        availMap[slot.day].push({ start: slot.startTime, end: slot.endTime });
      });
      setAvailability(availMap);

      if (user.badges && user.badges.length > 0) {
        setBadges(user.badges);
      }
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('contact.')) {
      setFormData(prev => ({
        ...prev,
        contact: { ...prev.contact, [name.split('.')[1]]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const toggleTimeSlot = (day, hour) => {
    setAvailability(prev => {
      const dayAvail = prev[day] || [];
      const exists = dayAvail.some(t => t.start === `${hour}:00`);
      
      if (exists) {
        return {
          ...prev,
          [day]: dayAvail.filter(t => t.start !== `${hour}:00`)
        };
      } else {
        return {
          ...prev,
          [day]: [...dayAvail, { start: `${hour}:00`, end: `${parseInt(hour) + 1}:00` }]
        };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formattedAvailability = [];
      Object.entries(availability).forEach(([day, slots]) => {
        slots.forEach(slot => {
          const dayFull = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][DAYS.indexOf(day)];
          if (dayFull) {
            formattedAvailability.push({
              day: dayFull,
              startTime: slot.start,
              endTime: slot.end
            });
          }
        });
      });

      const submitData = {
        institution: formData.institution,
        department: formData.department,
        bio: formData.bio,
        availability: formattedAvailability
      };

      if (user.role === 'teacher') {
        submitData.subjects = formData.subjects.split(',').map(s => s.trim()).filter(Boolean);
        submitData.designation = formData.designation;
        submitData.qualifications = formData.qualifications.split(',').map(s => s.trim()).filter(Boolean);
        submitData.contact = {
          phone: formData.phone,
          officeHours: formData.officeHours
        };
        submitData.introVideo = formData.introVideo;
      } else if (user.role === 'student') {
        submitData.interests = formData.interests.split(',').map(s => s.trim()).filter(Boolean);
        submitData.year = formData.year;
        submitData.careerGoals = formData.careerGoals;
        submitData.learningStyle = formData.learningStyle;
      }

      await api.put('/profile/me', submitData);
      dispatch(loadUser());
      setEditing(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  };

  if (!user) return null;

  const getRoleBadge = (role) => {
    const badges = {
      admin:   { icon: FaCrown, color: 'var(--warning)', bg: 'rgba(245, 158, 11, 0.12)' },
      teacher: { icon: FaGraduationCap, color: 'var(--md-primary)', bg: 'rgba(94, 53, 177, 0.12)' },
      student: { icon: FaSchool, color: 'var(--md-success)', bg: 'rgba(56, 126, 72, 0.12)' }
    };
    return badges[role] || badges.student;
  };

  const roleStyle = getRoleBadge(user.role);

  return (
    <div className={styles.profile}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className={styles.heroCard}
      >
        <div className={styles.heroBackground}>
          <div className={styles.heroOverlay} />
        </div>
        
        <div className={styles.heroContent}>
          <div className={styles.avatarSection}>
            <div className={styles.avatar}>
              {user.profilePhoto && user.profilePhoto !== 'default-avatar.png' ? (
                <img src={user.profilePhoto} alt={user.name} />
              ) : (
                user.name?.charAt(0).toUpperCase()
              )}
            </div>
            {user.isVerified && (
              <span className={styles.verifiedBadge} title="Verified">
                <FiStar />
              </span>
            )}
          </div>
          
          <div className={styles.heroInfo}>
            <h1 className={`${styles.heroName} text-display-small`}>{user.name}</h1>
            <div className={styles.heroMeta}>
              <span className={styles.roleTag} style={{ color: roleStyle.color, background: roleStyle.bg }}>
                <roleStyle.icon size={14} /> {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </span>
              {user.designation && (
                <span className={styles.designation}>{user.designation}</span>
              )}
            </div>
            {user.department && (
              <p className={styles.heroDept}>
                <FiBookOpen /> {user.department} {user.institution && `• ${user.institution}`}
              </p>
            )}
          </div>

          {user.role === 'student' && (
            <div className={styles.quickStats}>
              <div className={styles.quickStat}>
                <span className={styles.quickStatValue}>{user.points || 0}</span>
                <span className={styles.quickStatLabel}>Points</span>
              </div>
              <div className={styles.quickStat}>
                <span className={styles.quickStatValue}>{user.loginStreak || 0}</span>
                <span className={styles.quickStatLabel}>Day Streak</span>
              </div>
              <div className={styles.quickStat}>
                <span className={styles.quickStatValue}>{badges.length || user.badges?.length || 0}</span>
                <span className={styles.quickStatLabel}>Badges</span>
              </div>
            </div>
          )}
        </div>

        {user.role === 'student' && badges.length > 0 && (
          <div className={styles.badgeRow}>
            {badges.slice(0, 5).map((badge, i) => (
              <span key={i} className={styles.badgeIcon} title={badge.name}>
{badge.icon || <FaTrophy />}
              </span>
            ))}
            {badges.length > 5 && <span className={styles.badgeMore}>+{badges.length - 5}</span>}
          </div>
        )}
      </motion.div>

      {user.bio && !editing && (
        <motion.div 
          className={styles.bioCard}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p>"{user.bio}"</p>
        </motion.div>
      )}

      <motion.div 
        className={styles.mainContent}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {editing ? (
          <form onSubmit={handleSubmit} className={styles.editForm}>
            <div className={styles.formSection}>
              <h3><FiUser /> Basic Information</h3>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Institution</label>
                  <input name="institution" value={formData.institution} onChange={handleChange} className={styles.input} />
                </div>
                <div className={styles.formGroup}>
                  <label>Department</label>
                  <input name="department" value={formData.department} onChange={handleChange} className={styles.input} />
                </div>
              </div>
              
              {user.role === 'teacher' && (
                <>
                  <div className={styles.formGroup}>
                    <label><FiAward /> Designation</label>
                    <input name="designation" value={formData.designation} onChange={handleChange} className={styles.input} placeholder="e.g., Assistant Professor" />
                  </div>
                  <div className={styles.formGroup}>
                    <label><FiBookOpen /> Qualifications (comma separated)</label>
                    <input name="qualifications" value={formData.qualifications} onChange={handleChange} className={styles.input} placeholder="PhD, MSc, BSc" />
                  </div>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label><FiPhone /> Phone</label>
                      <input name="phone" value={formData.phone} onChange={handleChange} className={styles.input} />
                    </div>
                    <div className={styles.formGroup}>
                      <label><FiClock /> Office Hours</label>
                      <input name="officeHours" value={formData.officeHours} onChange={handleChange} className={styles.input} placeholder="Mon-Fri 10AM-4PM" />
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label><FiVideo /> Introduction Video URL</label>
                    <input name="introVideo" value={formData.introVideo} onChange={handleChange} className={styles.input} placeholder="YouTube or Vimeo link" />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Subjects (comma separated)</label>
                    <input name="subjects" value={formData.subjects} onChange={handleChange} className={styles.input} placeholder="Math, Physics, Chemistry" />
                  </div>
                </>
              )}

              {user.role === 'student' && (
                <>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label>Academic Year</label>
                      <input name="year" value={formData.year} onChange={handleChange} className={styles.input} placeholder="e.g., 2024" />
                    </div>
                    <div className={styles.formGroup}>
                      <label><FiTarget /> Career Goals</label>
                      <input name="careerGoals" value={formData.careerGoals} onChange={handleChange} className={styles.input} placeholder="Your career aspirations" />
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Learning Style</label>
                    <select name="learningStyle" value={formData.learningStyle} onChange={handleChange} className={styles.input}>
                      <option value="">Select your learning style</option>
                      <option value="visual">Visual - Learn through images and videos</option>
                      <option value="auditory">Auditory - Learn through listening</option>
                      <option value="reading">Reading/Writing - Learn through text</option>
                      <option value="kinesthetic">Kinesthetic - Learn through doing</option>
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Interests (comma separated)</label>
                    <input name="interests" value={formData.interests} onChange={handleChange} className={styles.input} placeholder="Coding, Design, Music" />
                  </div>
                </>
              )}

              <div className={styles.formGroup}>
                <label>Bio</label>
                <textarea name="bio" value={formData.bio || ''} onChange={handleChange} className={styles.textarea} rows={3} placeholder="Tell us about yourself..." />
              </div>
            </div>

            {user.role === 'teacher' && (
              <div className={styles.formSection}>
                <h3><FiClock /> Weekly Availability</h3>
                <p className={styles.hint}>Click cells to mark available times</p>
                <div className={styles.scheduleGrid}>
                  <div className={styles.gridHeader}>
                    <span></span>
                    {DAYS.map(d => <span key={d}>{d}</span>)}
                  </div>
                  {TIME_SLOTS.map(hour => (
                    <div key={hour} className={styles.gridRow}>
                      <span className={styles.timeLabel}>{hour}</span>
                      {DAYS.map(day => (
                        <button
                          key={`${day}-${hour}`}
                          type="button"
                          className={`${styles.gridCell} ${availability[day]?.some(t => t.start === `${hour}:00`) ? styles.active : ''}`}
                          onClick={() => toggleTimeSlot(day, hour.split(':')[0])}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className={styles.formActions}>
              <button type="submit" className={styles.saveBtn}>Save Changes</button>
              <button type="button" onClick={() => setEditing(false)} className={styles.cancelBtn}>Cancel</button>
            </div>
          </form>
        ) : (
          <div className={styles.viewMode}>
            {user.role === 'teacher' && (
              <div className={styles.infoSection}>
                <h3><FiAward /> Professional Info</h3>
                <div className={styles.infoGrid}>
                  {user.designation && (
                    <div className={styles.infoItem}>
                      <span className={`${styles.infoLabel} text-caption`}>Designation</span>
                      <span className={`${styles.infoValue} text-body-medium`}>{user.designation}</span>
                    </div>
                  )}
                  {user.subjects?.length > 0 && (
                    <div className={styles.infoItem}>
                      <span className={styles.infoLabel}>Subjects</span>
                      <div className={styles.tagList}>
                        {user.subjects.map((s, i) => (
                          <span key={i} className={styles.tag}>{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {user.qualifications?.length > 0 && (
                    <div className={styles.infoItem}>
                      <span className={styles.infoLabel}>Qualifications</span>
                      <span className={styles.infoValue}>{user.qualifications.join(', ')}</span>
                    </div>
                  )}
                  {user.contact?.phone && (
                    <div className={styles.infoItem}>
                      <span className={`${styles.infoLabel} text-caption`}><FiPhone /> Phone</span>
                      <span className={`${styles.infoValue} text-body-medium`}>{user.contact.phone}</span>
                    </div>
                  )}
                  {user.contact?.officeHours && (
                    <div className={styles.infoItem}>
                      <span className={`${styles.infoLabel} text-caption`}><FiClock /> Office Hours</span>
                      <span className={`${styles.infoValue} text-body-medium`}>{user.contact.officeHours}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {user.role === 'student' && (
              <div className={styles.infoSection}>
                <h3><FiTarget /> Student Info</h3>
                <div className={styles.infoGrid}>
                  {user.year && (
                    <div className={styles.infoItem}>
                      <span className={`${styles.infoLabel} text-caption`}>Academic Year</span>
                      <span className={`${styles.infoValue} text-body-medium`}>{user.year}</span>
                    </div>
                  )}
                  {user.interests?.length > 0 && (
                    <div className={styles.infoItem}>
                      <span className={styles.infoLabel}>Interests</span>
                      <div className={styles.tagList}>
                        {user.interests.map((s, i) => (
                          <span key={i} className={styles.tag}>{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {user.careerGoals && (
                    <div className={styles.infoItem}>
                      <span className={`${styles.infoLabel} text-caption`}>Career Goals</span>
                      <span className={`${styles.infoValue} text-body-medium`}>{user.careerGoals}</span>
                    </div>
                  )}
                  {user.learningStyle && (
                    <div className={styles.infoItem}>
                      <span className={`${styles.infoLabel} text-caption`}>Learning Style</span>
                      <span className={`${styles.infoValue} text-body-medium`}>{user.learningStyle}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className={styles.infoSection}>
              <h3><FiMail /> Contact</h3>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <span className={`${styles.infoLabel} text-caption`}>Email</span>
                  <span className={`${styles.infoValue} text-body-medium`}>{user.email}</span>
                </div>
                {user.institution && (
                  <div className={styles.infoItem}>
                    <span className={`${styles.infoLabel} text-caption`}>Institution</span>
                    <span className={`${styles.infoValue} text-body-medium`}>{user.institution}</span>
                  </div>
                )}
                {user.department && (
                  <div className={styles.infoItem}>
                    <span className={`${styles.infoLabel} text-caption`}>Department</span>
                    <span className={`${styles.infoValue} text-body-medium`}>{user.department}</span>
                  </div>
                )}
              </div>
            </div>

            {user.role === 'teacher' && user.availability?.length > 0 && (
              <div className={styles.infoSection}>
                <h3><FiClock /> Availability</h3>
                <div className={styles.availabilityGrid}>
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => {
                    const daySlots = (user.availability || []).filter(a => a.day === day);
                    const shortDay = day.substring(0, 3);
                    return (
                      <div key={day} className={styles.availDay}>
                        <span className={styles.availDayLabel}>{shortDay}</span>
                        <div className={styles.availSlots}>
                          {daySlots.length > 0 ? daySlots.map((s, i) => (
                            <span key={i} className={styles.availSlot}>{s.startTime}-{s.endTime}</span>
                          )) : <span className={styles.availNone}>-</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {user.role === 'student' && badges.length > 0 && (
              <div className={styles.infoSection}>
                <h3><FiAward /> Badges Earned</h3>
                <div className={styles.badgeGrid}>
                  {badges.map((badge, i) => (
                    <div key={i} className={styles.badgeCard}>
                      <span className={styles.badgeEmoji}>{badge.icon || '🏆'}</span>
                      <span className={styles.badgeName}>{badge.name}</span>
                      {badge.description && <small>{badge.description}</small>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button onClick={() => setEditing(true)} className={`${styles.editBtn} text-label-medium`}>
              Edit Profile
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Profile;