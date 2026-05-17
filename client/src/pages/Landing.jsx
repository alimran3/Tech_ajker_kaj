import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion, useInView } from 'framer-motion';
import {
  FiArrowRight, FiBookOpen, FiUsers, FiAward, FiMessageSquare,
  FiCalendar, FiShield, FiTrendingUp, FiHeart, FiZap,
  FiCheck, FiStar, FiBarChart2, FiClipboard
} from 'react-icons/fi';
import styles from './Landing.module.css';

const fadeUp = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.4, 0, 0.2, 1] } } };
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };

const FadeSection = ({ children, className }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div ref={ref} className={className} initial="hidden" animate={inView ? 'show' : 'hidden'} variants={stagger}>
      {children}
    </motion.div>
  );
};

const FEATURES = [
  {
    icon: <FiCalendar />,
    color: 'var(--md-primary)',
    bg: 'var(--md-primary-container)',
    title: 'Smart Routine Builder',
    desc: 'Build department-wide weekly schedules with conflict detection. Auto-generate PDFs for sections, rooms, and labs.'
  },
  {
    icon: <FiBookOpen />,
    color: 'var(--md-secondary)',
    bg: 'var(--md-secondary-container)',
    title: 'Content Management',
    desc: 'Upload PDFs, videos, and slides. Students can annotate materials and access them offline through PWA support.'
  },
  {
    icon: <FiClipboard />, 
    color: 'var(--md-secondary)',
    bg: 'var(--md-secondary-container)',
    title: 'Quizzes & Assessments',
    desc: 'Create MCQ, True/False, short answer, and essay questions. Auto-grade objective answers instantly.'
  },
  {
    icon: <FiBarChart2 />, 
    color: 'var(--md-success)',
    bg: 'var(--md-success-container)',
    title: 'Engagement Analytics',
    desc: 'See exactly which students viewed each resource. Track quiz scores, submission rates, and early warning alerts.'
  },
  {
    icon: <FiMessageSquare />, 
    color: 'var(--md-warning)',
    bg: 'var(--md-warning-container)',
    title: 'Communication Hub',
    desc: 'Group and private messaging, section announcements with priority levels, and threaded discussion forums.'
  },
  {
    icon: <FiAward />,
    color: 'var(--md-primary)',
    bg: 'var(--md-primary-container)',
    title: 'Gamification',
    desc: 'Points for every learning activity, achievement badges, leaderboards, and rewards for top performers.'
  },
  {
    icon: <FiHeart />, 
    color: 'var(--md-error)',
    bg: 'var(--md-error-container)',
    title: 'Student Well-being',
    desc: 'Daily mood check-ins, anonymous feedback, stress level monitoring, and well-being resource library.'
  },
  {
    icon: <FiUsers />,
    color: 'var(--md-secondary)',
    bg: 'var(--md-secondary-container)',
    title: 'Mentor Matching',
    desc: 'Intelligent algorithm matches students with the right teacher based on interests, performance, and availability.'
  }
];

const STEPS = [
  { num: '01', title: 'Register & Verify', desc: 'Teachers register with institutional credentials. Admins verify and activate accounts.' },
  { num: '02', title: 'Set Up Sections', desc: 'Create department sections, configure rooms, and build the weekly routine schedule.' },
  { num: '03', title: 'Enroll Students', desc: 'Students join sections via unique codes. Teachers review and approve enrollment requests.' },
  { num: '04', title: 'Teach & Track', desc: 'Upload content, run quizzes, monitor progress, and keep students engaged every day.' }
];

const STATS = [
  { value: '9', label: 'Core Modules', icon: <FiZap /> },
  { value: '14+', label: 'Data Models', icon: <FiShield /> },
  { value: '100%', label: 'Free & Open', icon: <FiStar /> },
  { value: 'PWA', label: 'Works Offline', icon: <FiTrendingUp /> }
];

const Landing = () => {
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) navigate('/dashboard');
  }, [token, navigate]);

  return (
    <div className={styles.page}>
      {/* ── Navbar ────────────────────────── */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <div className={styles.logoMark}>T</div>
            <span>TeachSphere</span>
          </div>
          <div className={styles.headerActions}>
            <Link to="/login" className={`${styles.loginLink} text-label-medium`}>Sign In</Link>
            <Link to="/register" className={`${styles.ctaSmall} text-label-medium`}>Get Started Free</Link>
          </div>
        </div>
      </header>

      {/* ── Hero ─────────────────────────── */}
      <section className={styles.hero}>
        <motion.div
          className={styles.heroContent}
          initial="hidden"
          animate="show"
          variants={stagger}
        >
          <motion.div className={`${styles.heroBadge} text-caption`} variants={fadeUp}>
            <FiZap size={13} /> Complete Teaching & Learning Platform
          </motion.div>
          <motion.h1 className={styles.heroTitle} variants={fadeUp}>
            The modern platform for<br />
            <span className={styles.heroHighlight}>teachers who care.</span>
          </motion.h1>
          <motion.p className={`${styles.heroDesc} text-body-large`} variants={fadeUp}>
            TeachSphere brings department routine management, content delivery,
            assessments, gamification, and student well-being into one cohesive platform.
            Built for universities and colleges.
          </motion.p>
          <motion.div className={styles.heroCta} variants={fadeUp}>
            <Link to="/register" className={`${styles.primaryBtn} text-label-medium`}>
              Start Teaching Free <FiArrowRight />
            </Link>
            <Link to="/login" className={`${styles.secondaryBtn} text-label-medium`}>
              Sign In
            </Link>
          </motion.div>
          <motion.div className={styles.heroTrust} variants={fadeUp}>
            {['No credit card', 'Free forever', 'PWA support', 'Open source'].map(t => (
              <span key={t} className={`${styles.trustItem} text-caption`}>
                <FiCheck size={13} /> {t}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Floating preview cards */}
        <motion.div
          className={styles.heroCards}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          <div className={styles.floatCard}>
            <div className={styles.floatCardHeader}>
              <div className={styles.floatIcon} style={{ background: 'var(--md-primary-container)', color: 'var(--md-primary)' }}>
                <FiCalendar size={16} />
              </div>
              <span className="text-title-medium">Weekly Routine</span>
            </div>
            <div className={styles.routinePreview}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu'].map((d, i) => (
                <div key={d} className={styles.routineDay}>
                  <span className={`${styles.routineDayLabel} text-caption`}>{d}</span>
                  {[0, 1, 2].map(j => (
                    <div
                      key={j}
                      className={styles.routineSlot}
                      style={{ opacity: (i + j) % 3 === 0 ? 1 : (i + j) % 3 === 1 ? 0.6 : 0.25 }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className={`${styles.floatCard} ${styles.floatCard2}`}>
            <div className={styles.floatCardHeader}>
              <div className={styles.floatIcon} style={{ background: 'var(--md-secondary-container)', color: 'var(--md-secondary)' }}>
                <FiAward size={16} />
              </div>
              <span className="text-title-medium">Leaderboard</span>
            </div>
            {['Alex M.', 'Priya K.', 'Jordan L.'].map((name, i) => (
              <div key={name} className={styles.leaderRow}>
                <span className={`${styles.leaderRank} text-caption`}>#{i + 1}</span>
                <span className={`${styles.leaderName} text-body-medium`}>{name}</span>
                <span className={`${styles.leaderPoints} text-caption`}>{[2840, 2650, 2410][i]} pts</span>
              </div>
            ))}
          </div>

          <div className={`${styles.floatCard} ${styles.floatCard3}`}>
            <div className={styles.moodRow}>
              <span className={`${styles.moodLabel} text-caption`}>Class Mood Today</span>
              <div className={styles.moodEmojis}>
                <span title="Happy">Clear <strong className="text-body-medium">58%</strong></span>
                <span title="Confused">Unsure <strong className="text-body-medium">22%</strong></span>
                <span title="Stressed">Stressed <strong className="text-body-medium">20%</strong></span>
              </div>
            </div>
            <div className={styles.moodBar}>
              <div className={styles.moodFill} style={{ width: '58%', background: '#10B981' }} />
              <div className={styles.moodFill} style={{ width: '22%', background: '#F59E0B' }} />
              <div className={styles.moodFill} style={{ width: '20%', background: '#ef4444' }} />
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Stats ─────────────────────────── */}
      <FadeSection className={styles.statsSection}>
        <div className={styles.statsGrid}>
          {STATS.map(s => (
            <motion.div key={s.label} className={styles.statItem} variants={fadeUp}>
              <span className={`${styles.statIcon} text-title-large`}>{s.icon}</span>
              <span className={`${styles.statValue} text-headline-medium`}>{s.value}</span>
              <span className={`${styles.statLabel} text-caption`}>{s.label}</span>
            </motion.div>
          ))}
        </div>
      </FadeSection>

      {/* ── Features ──────────────────────── */}
      <section className={styles.featuresSection}>
        <FadeSection className={styles.sectionHeader}>
          <motion.span className={`${styles.sectionBadge} text-caption`} variants={fadeUp}>Everything you need</motion.span>
          <motion.h2 className={`${styles.sectionTitle} text-headline-medium`} variants={fadeUp}>
            A complete platform, not just a portal
          </motion.h2>
          <motion.p className={`${styles.sectionDesc} text-body-large`} variants={fadeUp}>
            TeachSphere goes beyond simple file sharing. Every module is purpose-built for the real challenges of university teaching.
          </motion.p>
        </FadeSection>
        <FadeSection className={styles.featuresGrid}>
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} className={styles.featureCard} variants={fadeUp}>
              <div className={styles.featureIcon} style={{ background: f.bg, color: f.color }}>
                {f.icon}
              </div>
              <h3 className={`${styles.featureTitle} text-title-large`}>{f.title}</h3>
              <p className={`${styles.featureDesc} text-body-medium`}>{f.desc}</p>
            </motion.div>
          ))}
        </FadeSection>
      </section>

      {/* ── How It Works ──────────────────── */}
      <section className={styles.howSection}>
        <FadeSection className={styles.sectionHeader}>
          <motion.span className={`${styles.sectionBadge} text-caption`} variants={fadeUp}>Simple setup</motion.span>
          <motion.h2 className={`${styles.sectionTitle} text-headline-medium`} variants={fadeUp}>Up and running in minutes</motion.h2>
        </FadeSection>
        <FadeSection className={styles.stepsGrid}>
          {STEPS.map((step, i) => (
            <motion.div key={step.num} className={styles.stepCard} variants={fadeUp}>
              <div className={`${styles.stepNum} text-title-large`}>{step.num}</div>
              {i < STEPS.length - 1 && <div className={styles.stepConnector} />}
              <h3 className={`${styles.stepTitle} text-title-large`}>
                {step.title}
              </h3>
              <p className={`${styles.stepDesc} text-body-medium`}>
                {step.desc}
              </p>
            </motion.div>
          ))}
        </FadeSection>
      </section>

      {/* ── Role Breakdown ────────────────── */}
      <section className={styles.rolesSection}>
        <FadeSection className={styles.sectionHeader}>
          <motion.span className={`${styles.sectionBadge} text-caption`} variants={fadeUp}>Three roles, one platform</motion.span>
          <motion.h2 className={`${styles.sectionTitle} text-headline-medium`} variants={fadeUp}>Designed for everyone</motion.h2>
        </FadeSection>
        <FadeSection className={styles.rolesGrid}>
          {[
            {
              role: 'Admin',
              color: 'var(--md-secondary)',
              bg: 'var(--md-secondary-container)',
              icon: <FiShield />, 
              perks: ['Verify teacher accounts', 'Manage platform settings', 'Monitor system analytics', 'Handle disputes']
            },
            {
              role: 'Teacher',
              color: 'var(--md-primary)',
              bg: 'var(--md-primary-container)',
              icon: <FiBookOpen />,
              perks: ['Build department routines', 'Manage content & quizzes', 'Track student engagement', 'Anonymous feedback insight'],
              featured: true
            },
            {
              role: 'Student',
              color: 'var(--md-secondary)',
              bg: 'var(--md-secondary-container)',
              icon: <FiUsers />,
              perks: ['Access personalized schedule', 'Annotate learning materials', 'Earn points & badges', 'Find a mentor']
            }
          ].map(r => (
            <motion.div
              key={r.role}
              className={`${styles.roleCard} ${r.featured ? styles.roleFeatured : ''}`}
              variants={fadeUp}
            >
              {r.featured && <div className={`${styles.popularBadge} text-caption`}>Most Popular</div>}
              <div className={styles.roleIcon} style={{ background: r.bg, color: r.color }}>{r.icon}</div>
              <h3 className={`${styles.roleTitle} text-title-large`}>{r.role}</h3>
              <ul className={styles.roleList}>
                {r.perks.map(p => (
                  <li key={p} className="text-body-medium">
                    <FiCheck className={`${styles.roleCheck} text-caption`} style={{ color: r.color }} />
                    {p}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </FadeSection>
      </section>

      {/* ── CTA ───────────────────────────── */}
      <FadeSection className={styles.ctaSection}>
        <motion.div className={styles.ctaBox} variants={fadeUp}>
          <div className={styles.ctaOrb} />
          <h2 className={`${styles.ctaTitle} text-headline-medium`}>Ready to transform your classroom?</h2>
          <p className={`${styles.ctaDesc} text-body-large`}>
            Join thousands of educators who use TeachSphere to deliver better education experiences every day.
          </p>
          <div className={styles.ctaBtns}>
            <Link to="/register" className={`${styles.primaryBtn} text-label-medium`}>
              Create Free Account <FiArrowRight />
            </Link>
            <Link to="/login" className={`${styles.secondaryBtn} text-label-medium`}>Sign In</Link>
          </div>
        </motion.div>
      </FadeSection>

      {/* ── Footer ────────────────────────── */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerLogo}>
            <div className={styles.logoMark}>T</div>
            <span>TeachSphere</span>
          </div>
          <p className={`${styles.footerCopy} text-caption`}>
            © {new Date().getFullYear()} TeachSphere · Free & Open Source · Built for education
          </p>
          <div className={styles.footerLinks}>
            <Link to="/login" className="text-caption">Login</Link>
            <Link to="/register" className="text-caption">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;