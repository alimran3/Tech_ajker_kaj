import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchMessages, sendMessage } from '../store/slices/messageSlice';
import api from '../utils/api';
import { FiUser, FiSend, FiMessageSquare, FiBookOpen, FiSearch, FiChevronLeft, FiAlertCircle } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './Messages.module.css';

const Messages = () => {
  const { conversations, loading, error } = useSelector(state => state.messages);
  const { user } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const [text, setText] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (user?._id) {
      console.log('User:', user);
      dispatch(fetchMessages({ }));
      
      const interval = setInterval(() => {
        dispatch(fetchMessages({ }));
      }, 3000);
      
      const loadContacts = async () => {
        try {
          const endpoint = user.role === 'teacher' 
            ? '/users/students' 
            : '/users/teachers';
          
          const res = await api.get(endpoint);
          if (res.data && res.data.length > 0) {
            setContacts(res.data);
          } else {
            // Fallback: fetch all users
            const res2 = await api.get('/users');
            if (res2?.data) {
              const others = (Array.isArray(res2.data) ? res2.data : res2.data.users || []).filter(u => u._id !== user._id);
              setContacts(others);
            }
          }
        } catch (err) {
          console.error('Failed to load contacts:', err);
          // Fallback on error
          try {
            const res2 = await api.get('/users');
            if (res2?.data) {
              const others = (Array.isArray(res2.data) ? res2.data : res2.data.users || []).filter(u => u._id !== user._id);
              setContacts(others);
            }
          } catch (e) {
            console.error('Fallback also failed:', e);
          }
        }
      };
      loadContacts();
      
      return () => clearInterval(interval);
    }
  }, [dispatch, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations, selectedUser]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !selectedUser) return;
    
    const receiverId = selectedUser._id;
    console.log('Sending to:', receiverId, 'content:', text);
    
    setSending(true);
    try {
      const res = await api.post('/messages', { 
        content: text, 
        receiver: receiverId 
      });
      console.log('Message sent:', res.data);
      setText('');
      await dispatch(fetchMessages({ }));
      console.log('Messages refreshed, total:', conversations.length);
    } catch (err) {
      console.error('Error:', err.response || err);
      alert('Failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setSending(false);
    }
  };

  const filteredContacts = contacts.filter(c => 
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredMessages = selectedUser 
    ? conversations.filter(m => {
        const senderId = typeof m.sender === 'object' ? m.sender._id : m.sender;
        const receiverId = typeof m.receiver === 'object' ? m.receiver._id : m.receiver;
        
        const currentUserId = String(user._id);
        const selectedUserId = String(selectedUser._id);
        const msgSenderId = String(senderId);
        const msgReceiverId = String(receiverId);
        
        const isMatch = (msgSenderId === currentUserId && msgReceiverId === selectedUserId) ||
               (msgSenderId === selectedUserId && msgReceiverId === currentUserId);
        
        return isMatch;
      }).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    : [];

  const getLastMessage = (contactId) => {
    const currentUserId = String(user._id);
    const contactIdStr = String(contactId);
    const msgs = conversations.filter(m => {
      const senderId = String(typeof m.sender === 'object' ? m.sender._id : m.sender);
      const receiverId = String(typeof m.receiver === 'object' ? m.receiver._id : m.receiver);
      return (senderId === currentUserId && receiverId === contactIdStr) ||
             (senderId === contactIdStr && receiverId === currentUserId);
    });
    return msgs[msgs.length - 1];
  };

  const formatTime = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    if (diff < 86400000) return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <FiMessageSquare className={styles.headerIcon} />
        <h2 className="text-display-medium">Messages</h2>
      </div>
      
      <div className={styles.layout}>
        <div className={`${styles.sidebar} ${selectedUser ? styles.hiddenMobile : ''}`}>
          <div className={styles.searchBox}>
            <FiSearch className={styles.searchIcon} />
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className={`${styles.sectionTitle} text-caption`}>
            {user?.role === 'teacher' ? 'Students' : 'Teachers'}
            <span>{filteredContacts.length}</span>
          </div>
          
          <div className={styles.contactList}>
            {filteredContacts.map(contact => {
              const lastMsg = getLastMessage(contact._id);
              return (
                <div 
                  key={contact._id}
                  className={`${styles.contactCard} ${selectedUser?._id === contact._id ? styles.active : ''}`}
                  onClick={() => {
                    console.log('Selected contact:', contact);
                    setSelectedUser(contact);
                  }}
                >
                  <div className={styles.avatar}>
                    {contact.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className={styles.contactContent}>
                    <div className={styles.contactTop}>
                      <span className={`${styles.contactName} text-body-medium`}>{contact.name}</span>
                      {lastMsg && <span className={styles.msgTime}>{formatTime(lastMsg.createdAt)}</span>}
                    </div>
                    <div className={styles.contactMeta}>
                      {contact.role === 'teacher' ? (
                        <span className={styles.tag}><FiBookOpen /> {contact.department || 'Teacher'}</span>
                      ) : (
                        <span className={`${styles.email} text-caption`}>{contact.email}</span>
                      )}
                    </div>
                    {lastMsg && (
                      <p className={`${styles.lastMsg} text-body-medium`}>{lastMsg.content.slice(0, 40)}{lastMsg.content.length > 40 ? '...' : ''}</p>
                    )}
                  </div>
                </div>
              );
            })}
            {filteredContacts.length === 0 && (
              <div className={styles.empty}>No contacts found</div>
            )}
          </div>
        </div>

        <div className={`${styles.chatArea} ${!selectedUser ? styles.hidden : ''}`}>
          <AnimatePresence mode="wait">
            {selectedUser ? (
              <motion.div 
                key="chat"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className={styles.chatBox}
              >
                <div className={styles.chatHeader}>
                  <button className={styles.backBtn} onClick={() => setSelectedUser(null)}>
                    <FiChevronLeft />
                  </button>
                  <div className={styles.chatAvatar}>
                    {selectedUser.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className={styles.chatInfo}>
                    <h3 className="text-title-large">{selectedUser.name}</h3>
                    <span>{selectedUser.role === 'teacher' ? 'Teacher' : 'Student'}</span>
                  </div>
                </div>
                
                <div className={styles.messages}>
                  {filteredMessages.length === 0 ? (
                    <div className={styles.emptyChat}>
                      <FiMessageSquare size={40} />
                      <p className="text-body-large">Start a conversation</p>
                    </div>
                  ) : (
                    filteredMessages.map((msg, i) => {
                      const senderId = typeof msg.sender === 'object' ? msg.sender._id : msg.sender;
                      const isMine = String(senderId) === String(user._id);
                      const prevSenderId = i > 0 ? (typeof filteredMessages[i-1].sender === 'object' ? filteredMessages[i-1].sender._id : filteredMessages[i-1].sender) : null;
                      const showTime = i === 0 || String(prevSenderId) !== String(senderId);
                      return (
                        <motion.div 
                          key={msg._id} 
                          className={`${styles.msg} ${isMine ? styles.sent : styles.received}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                        >
                          <div className={styles.bubble}>{msg.content}</div>
                          {showTime && <span className={styles.msgDate}>{formatTime(msg.createdAt)}</span>}
                        </motion.div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>
                
                <form onSubmit={handleSend} className={styles.inputArea}>
                  <input 
                    value={text} 
                    onChange={e => setText(e.target.value)} 
                    placeholder="Type a message..."
                  />
                  <button type="submit" disabled={!text.trim()}>
                    <FiSend />
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={styles.welcome}
              >
                <FiMessageSquare size={64} />
                <h3 className="text-headline-medium">Your Messages</h3>
                <p className="text-body-large">Select a contact to start chatting</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Messages;