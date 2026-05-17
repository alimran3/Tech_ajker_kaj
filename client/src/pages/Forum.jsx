import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiMessageSquare, FiPlus, FiHeart, FiTrash2, FiCornerDownRight,
  FiChevronDown, FiChevronUp, FiBookOpen, FiUser, FiClock, FiSearch,
  FiSend, FiX, FiMapPin, FiFilter
} from 'react-icons/fi';
import api from '../utils/api';
import styles from './Forum.module.css';

const ROLE_COLOR = { teacher: 'var(--primary)', admin: 'var(--accent)', student: 'var(--secondary)' };
const ROLE_LABEL = { teacher: 'Teacher', admin: 'Admin', student: 'Student' };

const timeAgo = (date) => {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const Avatar = ({ name, role, size = 36 }) => {
  const initials = (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className={styles.avatar} style={{ width: size, height: size, background: ROLE_COLOR[role] || 'var(--primary)' }}>
      {initials}
    </div>
  );
};

const ReplyForm = ({ postId, onReply, onCancel }) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  useEffect(() => { ref.current?.focus(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await api.post(`/forum/${postId}/reply`, { content: text });
      onReply(res.data);
      setText('');
    } catch { /* silent */ } finally { setLoading(false); }
  };

  return (
    <form className={styles.replyForm} onSubmit={submit}>
      <textarea
        ref={ref}
        className={`${styles.replyInput} text-body-medium`}
        placeholder="Write a reply..."
        value={text}
        onChange={e => setText(e.target.value)}
        rows={2}
      />
      <div className={styles.replyActions}>
        <button type="button" className={`${styles.cancelBtn} text-label-medium`} onClick={onCancel}><FiX /> Cancel</button>
        <button type="submit" className={`${styles.sendBtn} text-label-medium`} disabled={loading || !text.trim()}>
          <FiSend /> {loading ? 'Sending…' : 'Reply'}
        </button>
      </div>
    </form>
  );
};

const PostCard = ({ post, currentUser, onDelete, onLike, onUpdate }) => {
  const [expanded, setExpanded] = useState(false);
  const [replying, setReplying] = useState(false);
  const liked = post.likes?.includes(currentUser?._id);

  const handleLike = async () => {
    try {
      const res = await api.post(`/forum/${post._id}/like`);
      onLike(post._id, res.data.likes);
    } catch { /* silent */ }
  };

  const handleReply = (updated) => {
    onUpdate(updated);
    setReplying(false);
    setExpanded(true);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/forum/${post._id}`);
      onDelete(post._id);
    } catch { /* silent */ }
  };

  const canDelete = currentUser?._id === post.author?._id || currentUser?.role === 'admin' || currentUser?.role === 'teacher';
  const replyCount = post.replies?.length || 0;

  return (
    <motion.div
      className={`${styles.postCard} ${post.isAnnouncement ? styles.pinnedCard : ''}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      layout
    >
      {post.isAnnouncement && (
        <div className={styles.pinnedBadge}><FiMapPin size={12} /> Pinned Announcement</div>
      )}
      <div className={styles.postHeader}>
        <Avatar name={post.author?.name} role={post.author?.role} />
        <div className={styles.postMeta}>
          <span className="text-title-large">{post.author?.name || 'Unknown'}</span>
          <span className="text-caption" style={{ color: ROLE_COLOR[post.author?.role] }}>
            {ROLE_LABEL[post.author?.role] || ''}
          </span>
          <span className="text-caption"><FiClock size={12} />{timeAgo(post.createdAt)}</span>
        </div>
        {canDelete && (
          <button className={styles.deleteBtn} onClick={handleDelete} title="Delete post"><FiTrash2 size={14} /></button>
        )}
      </div>

      {post.title && <h3 className="text-title-large">{post.title}</h3>}
      <p className="text-body-large">{post.content}</p>

      <div className={styles.postFooter}>
        <button className={`${styles.footerBtn} ${liked ? styles.liked : ''}`} onClick={handleLike}>
          <FiHeart size={14} /> {post.likes?.length || 0}
        </button>
        <button className={styles.footerBtn} onClick={() => setReplying(r => !r)}>
          <FiCornerDownRight size={14} /> Reply
        </button>
        {replyCount > 0 && (
          <button className={styles.footerBtn} onClick={() => setExpanded(e => !e)}>
            {expanded ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
            {replyCount} {replyCount === 1 ? 'reply' : 'replies'}
          </button>
        )}
      </div>

      <AnimatePresence>
        {replying && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <ReplyForm postId={post._id} onReply={handleReply} onCancel={() => setReplying(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {expanded && replyCount > 0 && (
          <motion.div
            className={styles.replies}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            {post.replies.map((reply, idx) => (
              <div key={idx} className={styles.replyCard}>
                <Avatar name={reply.author?.name} role={reply.author?.role} size={28} />
                <div className={styles.replyBody}>
                  <div className={styles.replyHeader}>
                    <span className="text-title-medium">{reply.author?.name || 'Unknown'}</span>
                    <span className="text-caption" style={{ color: ROLE_COLOR[reply.author?.role] }}>
                      {ROLE_LABEL[reply.author?.role] || ''}
                    </span>
                    <span className="text-caption">{timeAgo(reply.createdAt)}</span>
                  </div>
                  <p className="text-body-medium">{reply.content}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const NewPostModal = ({ sectionId, sectionName, onClose, onPost, isTeacher }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    try {
      const res = await api.post('/forum', { title, content, sectionId, isAnnouncement });
      onPost(res.data);
      onClose();
    } catch { /* silent */ } finally { setLoading(false); }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <motion.div
        className={styles.modal}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={e => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <h3 className="text-title-large">New Discussion</h3>
          <button className={styles.closeBtn} onClick={onClose}><FiX /></button>
        </div>
        <form onSubmit={submit} className={styles.modalForm}>
          <div className={styles.formGroup}>
            <label className="text-label-medium">Section</label>
            <div className={`${styles.sectionPill} text-label-medium`}><FiBookOpen size={14} />{sectionName}</div>
          </div>
          <div className={styles.formGroup}>
            <label className="text-label-medium">Title <span className="text-caption text-muted">(optional)</span></label>
            <input
              placeholder="Give your post a title..."
              value={title}
              onChange={e => setTitle(e.target.value)}
              className={`${styles.formInput} text-body-medium`}
            />
          </div>
          <div className={styles.formGroup}>
            <label className="text-label-medium">Message <span className="text-caption text-error">*</span></label>
            <textarea
              placeholder="What's on your mind? Ask a question, share an idea..."
              value={content}
              onChange={e => setContent(e.target.value)}
              className={`${styles.formTextarea} text-body-medium`}
              rows={4}
              required
            />
          </div>
          {isTeacher && (
            <label className={styles.checkLabel}>
              <input
                type="checkbox"
                checked={isAnnouncement}
                onChange={e => setIsAnnouncement(e.target.checked)}
              />
              <span className="text-body-medium">Pin as announcement</span>
            </label>
          )}
          <div className={styles.modalActions}>
            <button type="button" className={`${styles.cancelBtn} text-label-medium`} onClick={onClose}>Cancel</button>
            <button type="submit" className={`${styles.sendBtn} text-label-medium`} disabled={loading || !content.trim()}>
              <FiSend /> {loading ? 'Posting…' : 'Post Discussion'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const Forum = () => {
  const { user } = useSelector(state => state.auth);
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const isTeacher = user?.role === 'teacher';

  useEffect(() => {
    api.get('/sections').then(res => {
      setSections(res.data || []);
      if (res.data?.length > 0) setSelectedSection(res.data[0]);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedSection) return;
    setLoading(true);
    setPosts([]);
    api.get(`/forum?sectionId=${selectedSection._id}`)
      .then(res => setPosts(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedSection]);

  const handleDelete = (id) => setPosts(prev => prev.filter(p => p._id !== id));
  const handleLike = (id, likes) => setPosts(prev => prev.map(p => p._id === id ? { ...p, likes } : p));
  const handleUpdate = (updated) => setPosts(prev => prev.map(p => p._id === updated._id ? updated : p));
  const handlePost = (newPost) => setPosts(prev => [newPost, ...prev]);

  const filtered = posts.filter(p => {
    const matchSearch = !search || p.title?.toLowerCase().includes(search.toLowerCase()) || p.content?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'pinned' && p.isAnnouncement) || (filter === 'questions' && !p.isAnnouncement);
    return matchSearch && matchFilter;
  });

  const pinnedPosts = filtered.filter(p => p.isAnnouncement);
  const regularPosts = filtered.filter(p => !p.isAnnouncement);

  return (
    <div className={styles.page}>
      <div className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <FiMessageSquare />
          <span className="text-title-large">Discussions</span>
        </div>
        <div className={styles.sectionList}>
          {sections.length === 0 ? (
            <p className={`${styles.noSections} text-body-medium`}>No sections enrolled</p>
          ) : sections.map(sec => (
            <button
              key={sec._id}
              className={`${styles.sectionBtn} ${selectedSection?._id === sec._id ? styles.activeSection : ''}`}
              onClick={() => setSelectedSection(sec)}
            >
              <div className={styles.sectionBtnIcon}>{sec.name?.slice(0, 2).toUpperCase()}</div>
              <div className={styles.sectionBtnInfo}>
                <span className="text-title-medium">{sec.name}</span>
                <span className="text-caption text-muted">{sec.code}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.main}>
        {!selectedSection ? (
          <div className={styles.empty}>
            <FiMessageSquare size={48} />
            <h3 className="text-title-large">Select a section</h3>
            <p className="text-body-large">Choose a section from the left to view its discussions.</p>
          </div>
        ) : (
          <>
            <div className={styles.mainHeader}>
              <div>
                <h2 className="text-headline-medium">{selectedSection.name}</h2>
                <p className="text-body-large">
                  {posts.length} {posts.length === 1 ? 'discussion' : 'discussions'} · {selectedSection.students?.length || 0} students
                </p>
              </div>
              <button className={`${styles.newPostBtn} text-label-medium`} onClick={() => setShowModal(true)}>
                <FiPlus /> New Post
              </button>
            </div>

            <div className={styles.controls}>
              <div className={styles.searchBox}>
                <FiSearch className={styles.searchIcon} />
                <input
                  placeholder="Search discussions..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className={`${styles.searchInput} text-body-medium`}
                />
              </div>
              <div className={styles.filterBtns}>
                {['all', 'pinned', 'questions'].map(f => (
                  <button
                    key={f}
                    className={`${styles.filterBtn} ${filter === f ? styles.activeFilter : ''} text-label-medium`}
                    onClick={() => setFilter(f)}
                  >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className={styles.loadingPosts}>
                {[1, 2, 3].map(i => <div key={i} className={`${styles.postSkeleton} shimmer`} />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className={styles.empty}>
                <FiMessageSquare size={40} />
                <h3 className="text-title-large">{search ? 'No results found' : 'No discussions yet'}</h3>
                <p className="text-body-large">{search ? 'Try different keywords.' : 'Be the first to start a discussion!'}</p>
                {!search && (
                  <button className={`${styles.newPostBtn} text-label-medium`} onClick={() => setShowModal(true)}>
                    <FiPlus /> Start Discussion
                  </button>
                )}
              </div>
            ) : (
              <div className={styles.feed}>
                {pinnedPosts.length > 0 && (
                  <div className={styles.feedSection}>
                    <div className={styles.feedLabel}><FiMapPin size={12} /> Pinned</div>
                    {pinnedPosts.map(post => (
                      <PostCard
                        key={post._id}
                        post={post}
                        currentUser={user}
                        onDelete={handleDelete}
                        onLike={handleLike}
                        onUpdate={handleUpdate}
                      />
                    ))}
                  </div>
                )}
                {regularPosts.length > 0 && (
                  <div className={styles.feedSection}>
                    {pinnedPosts.length > 0 && <div className={styles.feedLabel}><FiMessageSquare size={12} /> Discussions</div>}
                    {regularPosts.map(post => (
                      <PostCard
                        key={post._id}
                        post={post}
                        currentUser={user}
                        onDelete={handleDelete}
                        onLike={handleLike}
                        onUpdate={handleUpdate}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <NewPostModal
            sectionId={selectedSection?._id}
            sectionName={selectedSection?.name}
            onClose={() => setShowModal(false)}
            onPost={handlePost}
            isTeacher={isTeacher}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Forum;