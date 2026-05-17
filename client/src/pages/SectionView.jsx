import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchContent } from '../store/slices/contentSlice';
import { fetchAnnouncements } from '../store/slices/announcementSlice';
import { fetchSectionById } from '../store/slices/sectionSlice';
import { FiFileText, FiVideo, FiImage, FiUpload, FiBell, FiPlus, FiCheck, FiClock, FiUsers, FiEdit, FiCalendar, FiUser, FiList } from 'react-icons/fi';
import { FaChartBar, FaBook, FaClipboardList, FaBullhorn, FaCalendarAlt } from 'react-icons/fa';
import { motion } from 'framer-motion';
import api from '../utils/api';
import axios from 'axios';
import styles from './SectionView.module.css';

const SectionView = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { items: content = [], loading: contentLoading } = useSelector(state => state.content);
  const { items: announcements = [] } = useSelector(state => state.announcements);
  const { current: section } = useSelector(state => state.sections);
  const { user, token } = useSelector(state => state.auth);
  const [mood, setMood] = useState('');
  const [activeTab, setActiveTab] = useState('content');
  const [uploading, setUploading] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadType, setUploadType] = useState('pdf');
  const [uploadWeek, setUploadWeek] = useState(1);
  const [uploadFile, setUploadFile] = useState(null);
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementMessage, setAnnouncementMessage] = useState('');
  const [announcementPriority, setAnnouncementPriority] = useState('normal');
  const [postingAnnouncement, setPostingAnnouncement] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [sectionQuizzes, setSectionQuizzes] = useState([]);
  const [quizzesLoading, setQuizzesLoading] = useState(false);
  const [quizResults, setQuizResults] = useState(null);
  const [selectedQuizResults, setSelectedQuizResults] = useState(null);

  const isTeacher = user?.role === 'teacher';
  // For now, show teacher options for any teacher - can be made section-specific later
  const isSectionTeacher = isTeacher;

  useEffect(() => {
    if (id && user) {
      dispatch(fetchSectionById(id));
      dispatch(fetchContent(id));
      dispatch(fetchAnnouncements(id));
      
      // Fetch quizzes for this section
      setQuizzesLoading(true);
      api.get(`/quizzes/available?sectionId=${id}`)
        .then(res => {
          setSectionQuizzes(res.data || []);
        })
        .catch(err => {
          console.log('Error fetching quizzes:', err);
        })
        .finally(() => {
          setQuizzesLoading(false);
        });
    }
  }, [id, user, dispatch]);

  const viewQuizResults = async (quizId) => {
    try {
      const res = await api.get(`/quizzes/${quizId}/results`);
      setSelectedQuizResults(res.data || []);
    } catch (err) {
      console.error('Error fetching results:', err);
      setSelectedQuizResults([]);
    }
  };

  const loading = contentLoading || !section;

  const handleMood = async (value) => {
    setMood(value);
    try {
      await api.post('/wellbeing/mood', {
        sectionId: id,
        mood: value
      });
    } catch (err) {
      console.log('Mood feedback submitted');
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile || !uploadTitle) return;
    
    setUploading(true);
    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('title', uploadTitle);
    formData.append('type', uploadType);
    formData.append('week', uploadWeek);
    formData.append('sectionId', id);

    try {
      await axios.post('/api/upload/content', formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });
      setSuccessMsg('Content uploaded successfully!');
      setUploadTitle('');
      setUploadFile(null);
      dispatch(fetchContent(id));
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      alert('Upload failed');
    }
    setUploading(false);
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!announcementTitle || !announcementMessage) return;
    
    setPostingAnnouncement(true);
    try {
      await axios.post('/api/announcements', {
        section: id,
        title: announcementTitle,
        message: announcementMessage,
        priority: announcementPriority
      }, { headers: { Authorization: `Bearer ${token}` } });
      setSuccessMsg('Announcement posted successfully!');
      setAnnouncementTitle('');
      setAnnouncementMessage('');
      dispatch(fetchAnnouncements(id));
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      alert('Failed to post announcement');
    }
    setPostingAnnouncement(false);
  };

  const typeIcons = {
    pdf: <FiFileText />,
    video: <FiVideo />,
    ppt: <FiFileText />,
    document: <FiFileText />,
    image: <FiImage />
  };

  if (loading) return <div className={styles.loading}>Loading...</div>;

  return (
    <>
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className="text-display-small">{section?.name}</h2>
            <p className="text-body-medium">{section?.code} • Semester {section?.semester}</p>
          </div>
          {section?.teacher && (
            <Link to={`/teacher/profile/${section.teacher._id}`} className={`${styles.teacherInfo} text-label-medium`}>
              <FiUsers size={14} /> {section.teacher.name || 'Instructor'}
            </Link>
          )}
        </div>

        {announcements.length > 0 && !isSectionTeacher && (
          <div className={styles.announcementAlert}>
            <div className={styles.alertBadge}>
              <FiBell size={16} />
              <span>Latest Announcement</span>
            </div>
            {announcements.slice(0, 2).map((a, i) => (
              <div key={a._id} className={styles.alertItem}>
                <div className={styles.alertTitle}>
                  <strong className="text-title-large">{a.title}</strong>
                  {(a.priority === 'important' || a.priority === 'urgent') && (
                    <span className={`${styles.alertTag} text-label-small`}>{a.priority}</span>
                  )}
                </div>
                <p className="text-body-medium">{a.message || a.content}</p>
                <span className={`${styles.alertMeta} text-caption`}>
                  {a.author?.name || 'Instructor'} • {new Date(a.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}

        {successMsg && (
          <div className={styles.successBanner}>
            <FiCheck /> {successMsg}
          </div>
        )}

        {isSectionTeacher && (
          <div className={styles.teacherActions}>
            <h3 className="text-headline-medium">Manage This Section</h3>
            <div className={styles.actionTabs}>
              <button 
                className={`${styles.actionTab} ${activeTab === 'content' ? styles.activeTab : ''}`}
                onClick={() => setActiveTab('content')}
              >
                <FiUpload /> Upload Content
              </button>
              <button 
                className={`${styles.actionTab} ${activeTab === 'quiz' ? styles.activeTab : ''}`}
                onClick={() => setActiveTab('quiz')}
              >
                <FiEdit /> Create Quiz
              </button>
              <button 
                className={`${styles.actionTab} ${activeTab === 'announcement' ? styles.activeTab : ''}`}
                onClick={() => setActiveTab('announcement')}
              >
                <FiBell /> Post Announcement
              </button>
            </div>

            <div className={styles.actionContent}>
              {activeTab === 'content' && (
                <div className={styles.uploadForm}>
                  <h4 className="text-title-large"><FiUpload /> Upload Learning Material</h4>
                  <form onSubmit={handleFileUpload}>
                    <input
                      type="text"
                      placeholder="Material Title"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      className={`${styles.input} text-body-medium`}
                      required
                    />
                    <div className={styles.formRow}>
                      <select 
                        value={uploadType} 
                        onChange={(e) => setUploadType(e.target.value)}
                        className={`${styles.select} text-body-medium`}
                      >
                        <option value="pdf">PDF</option>
                        <option value="video">Video</option>
                        <option value="ppt">PowerPoint</option>
                        <option value="document">Document</option>
                        <option value="image">Image</option>
                      </select>
                      <input
                        type="number"
                        placeholder="Week"
                        value={uploadWeek}
                        onChange={(e) => setUploadWeek(e.target.value)}
                        className={`${styles.input} text-body-medium`}
                        min={1}
                        style={{ width: 80 }}
                      />
                    </div>
                    <input
                      type="file"
                      onChange={(e) => setUploadFile(e.target.files[0])}
                      className={styles.fileInput}
                      required
                    />
                    <button type="submit" className="btn primary" disabled={uploading}>
                      {uploading ? 'Uploading...' : 'Upload Material'}
                    </button>
                  </form>
                </div>
              )}

              {activeTab === 'quiz' && (
                <div className={styles.quizRedirect}>
                  <FiEdit />
                  <h4 className="text-title-large">Create Quiz for this Section</h4>
                  <p className="text-body-medium">Create quizzes and assign them to this section</p>
                  <Link to={`/teacher/create-quiz?section=${id}`} className="btn primary">
                    <FiPlus /> Create Quiz
                  </Link>
                </div>
              )}

              {activeTab === 'announcement' && (
                <div className={styles.announcementForm}>
                  <h4 className="text-title-large"><FiBell /> Post Announcement</h4>
                  <form onSubmit={handlePostAnnouncement}>
                    <input
                      type="text"
                      placeholder="Announcement Title"
                      value={announcementTitle}
                      onChange={(e) => setAnnouncementTitle(e.target.value)}
                      className={`${styles.input} text-body-medium`}
                      required
                    />
                    <textarea
                      placeholder="Message for students..."
                      value={announcementMessage}
                      onChange={(e) => setAnnouncementMessage(e.target.value)}
                      className={`${styles.textarea} text-body-medium`}
                      rows={3}
                      required
                    />
                    <select 
                      value={announcementPriority} 
                      onChange={(e) => setAnnouncementPriority(e.target.value)}
                      className={`${styles.select} text-body-medium`}
                    >
                      <option value="normal">Normal</option>
                      <option value="important">Important</option>
                      <option value="urgent">Urgent</option>
                    </select>
                    <button type="submit" className="btn primary" disabled={postingAnnouncement}>
                      {postingAnnouncement ? 'Posting...' : 'Post Announcement'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}

        {isSectionTeacher && sectionQuizzes.length > 0 && (
          <div className={styles.quizResultsSection}>
            <h3 className="text-headline-medium"><FaChartBar /> Quiz Results</h3>
            <div className={styles.quizList}>
              {sectionQuizzes.map(quiz => (
                <div key={quiz._id} className={styles.quizResultItem}>
                  <div className={styles.quizInfo}>
                    <span className="text-title-large">{quiz.title}</span>
                    <span className="text-caption">{quiz.questions?.length || 0} questions</span>
                  </div>
                  <button 
                    className={`${styles.viewResultsBtn} text-label-medium`}
                    onClick={() => viewQuizResults(quiz._id)}
                  >
                    View Results
                  </button>
                </div>
              ))}
            </div>
            
            {selectedQuizResults && selectedQuizResults.length > 0 && (
              <div className={styles.resultsTable}>
                <h4 className="text-title-large">Submission Results</h4>
                <table>
                  <thead>
                    <tr>
                      <th className="text-caption">Student</th>
                      <th className="text-caption">Score</th>
                      <th className="text-caption">Percentage</th>
                      <th className="text-caption">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedQuizResults.map((result, idx) => (
                      <tr key={idx}>
                        <td className="text-body-medium">{result.student?.name || 'Unknown'}</td>
                        <td className="text-body-medium">{result.score} / {result.maxScore}</td>
                        <td className="text-body-medium">{result.percentage?.toFixed(1)}%</td>
                        <td className="text-body-medium">{result.submittedAt ? new Date(result.submittedAt).toLocaleDateString() : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {!isSectionTeacher && (
          <div className={styles.moodCard}>
            <h3 className="text-headline-medium">How are you feeling today?</h3>
            <div className={styles.moodButtons}>
              <button onClick={() => handleMood('happy')} className={`${mood === 'happy' ? styles.selected : ''} text-label-medium`}>
                😊 Happy
              </button>
              <button onClick={() => handleMood('neutral')} className={`${mood === 'neutral' ? styles.selected : ''} text-label-medium`}>
                😐 Okay
              </button>
              <button onClick={() => handleMood('stressed')} className={`${mood === 'stressed' ? styles.selected : ''} text-label-medium`}>
                😟 Stressed
              </button>
            </div>
          </div>
        )}
      </div>

      <div className={styles.grid}>
        <div className={styles.section}>
          <h2 className="text-headline-medium"><FaBook /> Learning Materials</h2>
          {content.length === 0 ? (
            <div className={styles.announcementEmpty}>
              <div className={styles.announcementEmptyIcon}>
                <FiFileText />
              </div>
              <h4 className="text-title-large">No materials yet</h4>
              <p className="text-body-medium">Your instructor will upload study materials here</p>
            </div>
          ) : (
            <div className={styles.contentGrid}>
              {content.map(item => (
                <motion.a
                  key={item._id}
                  href={item.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${styles.contentCard} text-body-medium`}
                  whileHover={{ scale: 1.01 }}
                >
                  <span className={styles.contentIcon}>{typeIcons[item.type]}</span>
                  <h4 className="text-title-large">{item.title}</h4>
                  <small className="text-caption"><FaCalendarAlt /> Week {item.week}</small>
                </motion.a>
              ))}
            </div>
          )}
        </div>

        {!isSectionTeacher && sectionQuizzes.length > 0 && (
          <div className={styles.section}>
            <h2 className="text-headline-medium"><FaClipboardList /> Quizzes</h2>
            <div className={styles.contentGrid}>
              {sectionQuizzes.map(quiz => (
                <motion.div
                  key={quiz._id}
                  className={`${styles.contentCard} text-body-medium`}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => window.location.href = `/quiz/${quiz._id}`}
                  style={{ cursor: 'pointer' }}
                >
                  <span className={styles.contentIcon}><FiList /></span>
                  <h4 className="text-title-large">{quiz.title}</h4>
                  <small className="text-caption">{quiz.questions?.length || 0} questions</small>
                  {quiz.timeLimit && (
                    <small className="text-caption" style={{ display: 'block', marginTop: 4 }}>
                      ⏱️ {quiz.timeLimit} min
                    </small>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        <div className={styles.section}>
          <h2 className="text-headline-medium"><FaBullhorn /> Announcements</h2>
          {announcements.length === 0 ? (
            <div className={styles.announcementEmpty}>
              <div className={styles.announcementEmptyIcon}>
                <FiBell />
              </div>
              <h4 className="text-title-large">No announcements yet</h4>
              <p className="text-body-medium">Check back later for updates from your instructor</p>
            </div>
          ) : (
            announcements.map(a => (
              <div key={a._id} className={styles.announcement}>
                <div className={styles.announcementHeader}>
                  <div className={styles.announcementTitle}>
                    <div className={styles.announcementIcon}>
                      <FiBell size={16} />
                    </div>
                    <h4 className="text-title-large">{a.title}</h4>
                  </div>
                  {a.priority && a.priority !== 'normal' && (
                    <span className={`${styles.priorityBadge} text-label-small ${styles[a.priority]}`}>
                      {a.priority}
                    </span>
                  )}
                </div>
                <div className={styles.announcementBody}>
                  <p className="text-body-medium">{a.message || a.content}</p>
                </div>
                <div className={styles.announcementFooter}>
                  <div className={styles.announcementMeta}>
                    <span className="text-caption"><FiUser size={12} /> {a.author?.name || 'Instructor'}</span>
                    <span className="text-caption"><FiCalendar size={12} /> {new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    <span className="text-caption"><FiClock size={12} /> {new Date(a.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default SectionView;