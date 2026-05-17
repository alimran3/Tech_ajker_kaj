import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../utils/api';
import { FiHeart, FiBookOpen, FiCoffee, FiSmile, FiPhone, FiArrowRight, FiMail } from 'react-icons/fi';
import { FaLeaf, FaTint, FaBed, FaRunning, FaSpa, FaUsers } from 'react-icons/fa';
import { motion } from 'framer-motion';
import styles from './WellbeingResources.module.css';

const tips = [
  { title: 'Take Regular Breaks',  desc: 'Step away from screens every 25-30 minutes', icon: FaLeaf },
  { title: 'Stay Hydrated',        desc: 'Drink at least 8 glasses of water daily',     icon: FaTint },
  { title: 'Quality Sleep',        desc: 'Aim for 7-9 hours of sleep each night',       icon: FaBed },
  { title: 'Physical Activity',    desc: 'Exercise for at least 30 minutes daily',      icon: FaRunning },
  { title: 'Mindful Breathing',    desc: 'Practice deep breathing for 5 minutes',       icon: FaSpa },
  { title: 'Social Connections',   desc: 'Stay connected with friends and family',      icon: FaUsers }
];

const resources = [
  {
    title: 'Mental Health Support',
    desc: 'Access professional counseling and therapy services',
    icon: <FiHeart />,
    color: '#FF6B4A',
    links: [
      { text: 'Campus Counseling Center', url: '#' },
      { text: '24/7 Crisis Hotline', url: '#' },
      { text: 'Online Therapy', url: '#' }
    ]
  },
  {
    title: 'Academic Resources',
    desc: 'Get help with study strategies and time management',
    icon: <FiBookOpen />,
    color: '#4AECEC',
    links: [
      { text: 'Study Skills Workshop', url: '#' },
      { text: 'Tutoring Services', url: '#' },
      { text: 'Learning Center', url: '#' }
    ]
  },
  {
    title: 'Relaxation Zone',
    desc: 'Relaxation techniques and mindfulness practices',
    icon: <FiCoffee />,
    color: '#22C55E',
    links: [
      { text: 'Meditation Guide', url: '#' },
      { text: 'Yoga Sessions', url: '#' },
      { text: 'Music Therapy', url: '#' }
    ]
  },
  {
    title: 'Peer Support',
    desc: 'Connect with fellow students for mutual support',
    icon: <FiSmile />,
    color: '#FBBF24',
    links: [
      { text: 'Study Groups', url: '#' },
      { text: 'Mentor Program', url: '#' },
      { text: 'Discussion Forums', url: '#' }
    ]
  }
];

const quotes = [
  "Take care of your body. It's the only place you have to live. — Jim Rohn",
  "You don't have to control your thoughts. You just have to stop letting them control you. — Dan Millman",
  "Self-care is not self-indulgence, it is self-preservation. — Audre Lorde",
  "Almost everything will work again if you unplug it for a few minutes, including you. — Anne Lamott",
  "The greatest weapon against stress is our ability to choose one thought over another. — William James"
];

const WellbeingResources = () => {
  const [quote, setQuote] = useState('');
  const { user } = useSelector(state => state.auth);

  useEffect(() => {
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  const refreshQuote = () => {
    let newQuote;
    do {
      newQuote = quotes[Math.floor(Math.random() * quotes.length)];
    } while (newQuote === quote && quotes.length > 1);
    setQuote(newQuote);
  };

  return (
    <div className={styles.container}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className={styles.header}>
          <h1 className="text-display-medium"><FiHeart /> Wellbeing Hub</h1>
          <p className={`${styles.subtitle} text-body-large`}>Your mental health matters. Take care of yourself.</p>
        </div>

        {user?.role === 'student' && (
          <div className={styles.welcomeCard}>
            <h3 className="text-title-large">Welcome, {user.name}!</h3>
            <p className="text-body-large">Remember: It's okay to not be okay. Take breaks, ask for help, and prioritize your wellbeing.</p>
          </div>
        )}

        <div className={styles.tipsSection}>
          <h2 className="text-headline-medium">Quick Wellness Tips</h2>
          <div className={styles.tipsGrid}>
            {tips.map((tip, index) => (
              <motion.div 
                key={index}
                className={styles.tipCard}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <span className={styles.tipIcon}><tip.icon size={24} /></span>
                <div className={styles.tipContent}>
                  <h4 className="text-title-large">{tip.title}</h4>
                  <p className="text-body-medium">{tip.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className={styles.resourcesSection}>
          <h2 className="text-headline-medium">Support Resources</h2>
          <div className={styles.resourcesGrid}>
            {resources.map((resource, index) => (
              <motion.div 
                key={index}
                className={styles.resourceCard}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + 0.3 }}
                style={{ borderTop: `4px solid ${resource.color}` }}
              >
                <div className={styles.resourceIcon} style={{ backgroundColor: `${resource.color}20`, color: resource.color }}>
                  {resource.icon}
                </div>
                <h3 className="text-title-large">{resource.title}</h3>
                <p className="text-body-medium">{resource.desc}</p>
                <div className={styles.resourceLinks}>
                  {resource.links.map((link, i) => (
                    <a key={i} href={link.url} className={styles.resourceLink}>
                      {link.text} <FiArrowRight />
                    </a>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className={styles.contactSection}>
          <h2 className="text-headline-medium">Emergency Contacts</h2>
          <div className={styles.contactGrid}>
            <div className={styles.contactCard}>
              <div className={styles.contactIcon}>
                <FiPhone />
              </div>
              <div className={styles.contactInfo}>
                <h4 className="text-title-medium">24/7 Helpline</h4>
                <p className="text-body-medium">1-800-XXX-XXXX</p>
              </div>
            </div>
            <div className={styles.contactCard}>
              <div className={styles.contactIcon}>
                <FiMail />
              </div>
              <div className={styles.contactInfo}>
                <h4 className="text-title-medium">Counseling Email</h4>
                <p className="text-body-medium">counseling@university.edu</p>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.quoteSection}>
          <blockquote className="text-body-large">"{quote}"</blockquote>
          <button onClick={refreshQuote} className={`${styles.refreshBtn} text-label-medium`}>
            New Quote
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default WellbeingResources;