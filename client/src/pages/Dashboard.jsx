import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchSections } from '../store/slices/sectionSlice';
import { Link } from 'react-router-dom';
import { FiBookOpen, FiAward, FiTrendingUp, FiCalendar, FiMessageSquare, FiUsers, FiFileText, FiChevronRight, FiZap, FiTarget, FiStar, FiEdit, FiClock, FiArrowRight, FiSearch, FiGrid, FiMessageCircle, FiUpload, FiBarChart2 } from 'react-icons/fi';
import { motion } from 'framer-motion';
import LoadingSpinner from '../components/common/LoadingSpinner';
import api from '../utils/api';
import styles from './Dashboard.module.css';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items: sections, loading } = useSelector((state) => state.sections);
  const [upcomingQuizzes, setUpcomingQuizzes] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const { token } = useSelector((state) => state.auth);
  const isTeacher = user?.role === 'teacher';

  useEffect(() => {
    dispatch(fetchSections());
  }, [dispatch]);

  useEffect(() => {
    if (token) {
      api.get('/announcements/latest')
        .then(res => setAnnouncements(res.data.slice(0, 3)))
        .catch(console.error);
      
      if (!isTeacher) {
        api.get('/quizzes/available')
          .then(res => setUpcomingQuizzes(res.data.slice(0, 3)))
          .catch(console.error);
        
        api.get('/analytics/activity')
          .then(res => setRecentActivity(res.data.slice(0, 4)))
          .catch(() => setRecentActivity([]));
      }
    }
  }, [token, isTeacher]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className={styles.dashboard}>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={styles.container}>
        <div className={styles.heroSection}>
          <div className={styles.heroContent}>
            <h1 className="text-headline-medium">Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span></h1>
            <p className="text-body-large">{getGreeting()}</p>
          </div>
          <div className={styles.heroStats}>
            {!isTeacher ? (
              <>
                <div className={styles.statCard}>
                  <div className={styles.statIcon}>
                    <FiZap />
                  </div>
                  <div className={styles.statInfo}>
                    <span className="text-title-large">{user?.points || 0}</span>
                    <span className="text-label-medium text-muted">Points</span>
                  </div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statIcon}>
                    <FiTarget />
                  </div>
                  <div className={styles.statInfo}>
                    <span className="text-title-large">{user?.loginStreak || 0}</span>
                    <span className="text-label-medium text-muted">Day Streak</span>
                  </div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statIcon}>
                    <FiStar />
                  </div>
                  <div className={styles.statInfo}>
                    <span className="text-title-large">{user?.badges?.length || 0}</span>
                    <span className="text-label-medium text-muted">Badges</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className={styles.statCard}>
                  <div className={styles.statIcon}>
                    <FiBookOpen />
                  </div>
                  <div className={styles.statInfo}>
                    <span className="text-title-large">{sections.length}</span>
                    <span className="text-label-medium text-muted">Sections</span>
                  </div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statIcon}>
                    <FiUsers />
                  </div>
                  <div className={styles.statInfo}>
                    <span className="text-title-large">
                      {sections.reduce((acc, curr) => acc + (curr.students?.length || 0), 0)}
                    </span>
                    <span className="text-label-medium text-muted">Total Students</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className={styles.quickLinks}>
          {!isTeacher ? (
            <>
              <Link to="/sections/browse" className={styles.quickLink}>
                <div className={styles.quickLinkIcon}>
                  <FiSearch />
                </div>
                <span>Browse Courses</span>
              </Link>
              <Link to="/quiz/available" className={styles.quickLink}>
                <div className={styles.quickLinkIcon}>
                  <FiEdit />
                </div>
                <span>Quizzes</span>
              </Link>
              <Link to="/leaderboard" className={styles.quickLink}>
                <div className={styles.quickLinkIcon}>
                  <FiAward />
                </div>
                <span>Leaderboard</span>
              </Link>
              <Link to="/messages" className={styles.quickLink}>
                <div className={styles.quickLinkIcon}>
                  <FiMessageSquare />
                </div>
                <span>Messages</span>
              </Link>
              <Link to="/forum" className={styles.quickLink}>
                <div className={styles.quickLinkIcon}>
                  <FiMessageCircle />
                </div>
                <span>Discussions</span>
              </Link>
              <Link to="/mentor-match" className={styles.quickLink}>
                <div className={styles.quickLinkIcon}>
                  <FiUsers />
                </div>
                <span>Find Mentor</span>
              </Link>
            </>
          ) : (
            <>
              <Link to="/teacher/sections" className={styles.quickLink}>
                <div className={styles.quickLinkIcon}>
                  <FiBookOpen />
                </div>
                <span>My Sections</span>
              </Link>
              <Link to="/teacher/upload" className={styles.quickLink}>
                <div className={styles.quickLinkIcon}>
                  <FiUpload />
                </div>
                <span>Upload</span>
              </Link>
              <Link to="/teacher/create-quiz" className={styles.quickLink}>
                <div className={styles.quickLinkIcon}>
                  <FiEdit />
                </div>
                <span>Create Quiz</span>
              </Link>
              <Link to="/routine-maker" className={styles.quickLink}>
                <div className={styles.quickLinkIcon}>
                  <FiGrid />
                </div>
                <span>Routine</span>
              </Link>
              <Link to="/teacher/attendance" className={styles.quickLink}>
                <div className={styles.quickLinkIcon}>
                  <FiCalendar />
                </div>
                <span>Attendance</span>
              </Link>
              <Link to="/teacher/feedback-analytics" className={styles.quickLink}>
                <div className={styles.quickLinkIcon}>
                  <FiBarChart2 />
                </div>
                <span>Analytics</span>
              </Link>
            </>
          )}
        </div>

        <div className={styles.gridLayout}>
          <div className={styles.mainColumn}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h3 className="text-title-large"><FiBookOpen /> Your Courses</h3>
                <Link to="/section/all" className={styles.cardLink}>View all <FiArrowRight /></Link>
              </div>
              {sections.length === 0 ? (
                <div className={styles.emptyCard}>
                  <p className="text-body-large">No courses enrolled yet</p>
                  <Link to="/sections/browse" className="btn primary mt-lg">Browse Courses</Link>
                </div>
              ) : (
                <div className={styles.courseList}>
                  {sections.slice(0, 4).map((section, idx) => (
                    <motion.div
                      key={section._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <Link to={`/section/${section._id}`} className={styles.courseItem}>
                        <div className={styles.courseIcon}>
                          {section.code?.slice(0, 2)}
                        </div>
                        <div className={styles.courseInfo}>
                          <h4 className="text-title-large">{section.name}</h4>
                          <p className="text-body-medium">{section.teacher?.name}</p>
                        </div>
                        <div className={styles.courseMeta}>
                          <span><FiUsers /> {section.students?.length || 0}</span>
                          <span>Sem {section.semester}</span>
                        </div>
                        <FiChevronRight className={styles.courseArrow} />
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {upcomingQuizzes.length > 0 && (
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <h3 className="text-title-large"><FiCalendar /> Upcoming Quizzes</h3>
                  <Link to="/quiz/available" className={styles.cardLink}>View all <FiArrowRight /></Link>
                </div>
                <div className={styles.quizList}>
                  {upcomingQuizzes.map((quiz, idx) => (
                    <motion.div
                      key={quiz._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <Link to={`/quiz/${quiz._id}`} className={styles.quizItem}>
                        <div className={styles.quizIcon}>
                          <FiFileText />
                        </div>
                        <div className={styles.quizInfo}>
                          <h4 className="text-title-large">{quiz.title}</h4>
                          <p className="text-body-medium">{quiz.section?.name}</p>
                        </div>
                        <div className={styles.quizDetails}>
                          <span><FiFileText /> {quiz.questions?.length} Q</span>
                          <span><FiClock /> {quiz.timeLimit} min</span>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className={styles.sideColumn}>
            {announcements.length > 0 && (
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <h3 className="text-title-large"><FiFileText /> Announcements</h3>
                </div>
                <div className={styles.announceList}>
                  {announcements.map(a => (
                    <div key={a._id} className={styles.announceItem}>
                      <div className={styles.announceDot} />
                      <div className={styles.announceContent}>
                        <h4 className="text-title-medium">{a.title}</h4>
                        <p className="text-body-medium">{a.message?.slice(0, 60)}...</p>
                        <span className="text-caption text-muted">{formatDate(a.createdAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isTeacher && (
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <h3 className="text-title-large"><FiZap /> Quick Actions</h3>
                </div>
                <div className={styles.toolsGrid}>
                  <Link to="/teacher/sections" className={styles.toolItem}>
                    <FiEdit /> <span>Manage</span>
                  </Link>
                  <Link to="/teacher/create-quiz" className={styles.toolItem}>
                    <FiFileText /> <span>Quiz</span>
                  </Link>
                  <Link to="/teacher/upload" className={styles.toolItem}>
                    <FiBookOpen /> <span>Content</span>
                  </Link>
                  <Link to="/teacher/attendance" className={styles.toolItem}>
                    <FiCalendar /> <span>Attendance</span>
                  </Link>
                </div>
              </div>
            )}

            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h3 className="text-title-large"><FiTrendingUp /> Progress</h3>
              </div>
              <div className={styles.progressList}>
                <div className={styles.progressItem}>
                  <div className={styles.progressInfo}>
                    <span className="text-body-medium text-muted">Courses Progress</span>
                    <span className="text-body-medium">{sections.length > 0 ? Math.round((sections.length / 5) * 100) : 0}%</span>
                  </div>
                  <div className={styles.progressBar}>
                    <div className={styles.progressFill} style={{ width: `${sections.length > 0 ? Math.min((sections.length / 5) * 100, 100) : 0}%` }} />
                  </div>
                </div>
                <div className={styles.progressItem}>
                  <div className={styles.progressInfo}>
                    <span className="text-body-medium text-muted">Weekly Goal</span>
                    <span className="text-body-medium">{Math.min(((user?.loginStreak || 0) / 7) * 100, 100).toFixed(0)}%</span>
                  </div>
                  <div className={styles.progressBar}>
                    <div className={styles.progressFill} style={{ width: `${Math.min(((user?.loginStreak || 0) / 7) * 100, 100)}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning! Ready to learn something new?";
  if (hour < 17) return "Good afternoon! Keep up the great work!";
  return "Good evening! Time to wrap up and review your day.";
}

function formatDate(date) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getGradient(idx) {
  const gradients = [
    'linear-gradient(135deg, #3B82F6, #60A5FA)',
    'linear-gradient(135deg, #F97316, #FB923C)',
    'linear-gradient(135deg, #10B981, #34D399)',
    'linear-gradient(135deg, #8B5CF6, #A78BFA)'
  ];
  return gradients[idx % gradients.length];
}

export default Dashboard;
