import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { FiPlus, FiSave, FiX, FiBookOpen, FiCheck, FiList } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './CreateQuiz.module.css';

const API_BASE = '/api';

const CreateQuiz = () => {
  const [searchParams] = useSearchParams();
  const preselectedSection = searchParams.get('section');
  const [title, setTitle] = useState('');
  const [sectionId, setSectionId] = useState(preselectedSection || '');
  const [timeLimit, setTimeLimit] = useState(30);
  const [questions, setQuestions] = useState([
    { questionText: '', type: 'mcq', options: ['', '', '', ''], correctAnswerIndex: null, points: 10 }
  ]);
  const [sections, setSections] = useState([]);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(false);
  const { token } = useSelector(state => state.auth);

  useEffect(() => {
    if (token) {
      axios.get(`${API_BASE}/sections`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => setSections(res.data)).catch(console.error);
    }
  }, [token]);

  const addQuestion = () => {
    setQuestions([...questions, { 
      questionText: '', 
      type: 'mcq', 
      options: ['', '', '', ''], 
      correctAnswerIndex: null, 
      points: 10 
    }]);
  };

  const removeQuestion = (index) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const updateQuestion = (index, field, value) => {
    const newQ = [...questions];
    newQ[index][field] = value;
    if (field === 'type' && value === 'truefalse') {
      newQ[index].options = ['True', 'False'];
      newQ[index].correctAnswer = '';
    }
    setQuestions(newQ);
  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    const newQ = [...questions];
    newQ[qIndex].options[oIndex] = value;
    setQuestions(newQ);
  };

  const handleSubmit = async () => {
    if (!title || !sectionId) return alert('Please fill in title and select a section');
    const validQuestions = questions.filter(q => q.questionText.trim());
    if (validQuestions.length === 0) return alert('Add at least one question');
    
    setSaving(true);
    try {
      await axios.post(`${API_BASE}/quizzes`, {
        title,
        section: sectionId,
        questions: validQuestions,
        timeLimit,
        maxAttempts: 1
      }, { headers: { Authorization: `Bearer ${token}` } });
      setCreated(true);
      setTitle('');
      setSectionId('');
      setQuestions([{ questionText: '', type: 'mcq', options: ['', '', '', ''], correctAnswerIndex: null, points: 10 }]);
    } catch (err) {
      console.error(err);
      alert('Failed to create quiz');
    } finally {
      setSaving(false);
    }
  };

  const totalPoints = questions.reduce((sum, q) => sum + (q.points || 0), 0);

  return (
    <div className={styles.container}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className={styles.header}>
          <FiList size={28} />
          <h2 className="text-headline-medium">Create Quiz</h2>
        </div>

        {created && (
          <motion.div 
            className={styles.successBanner}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <FiCheck /> Quiz created successfully!
          </motion.div>
        )}

        <div className={styles.card}>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className="text-label-medium"><FiBookOpen /> Section</label>
              <select 
                value={sectionId} 
                onChange={e => setSectionId(e.target.value)}
                className={`${styles.select} text-body-medium`}
              >
                <option value="">Select Section</option>
                {sections.map(s => (
                  <option key={s._id} value={s._id}>{s.code} - {s.name}</option>
                ))}
              </select>
            </div>
            
            <div className={styles.formGroup}>
              <label className="text-label-medium">Time Limit (minutes)</label>
              <input 
                type="number" 
                value={timeLimit}
                onChange={e => setTimeLimit(Number(e.target.value))}
                className={`${styles.input} text-body-medium`}
                min={5}
                max={180}
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className="text-label-medium">Quiz Title</label>
            <input 
              placeholder="Enter quiz title..." 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              className={`${styles.input} text-body-medium`}
            />
          </div>
        </div>

        <div className={styles.questionsHeader}>
          <h3 className="text-title-large">Questions ({questions.length})</h3>
          <span className="text-caption text-primary">{totalPoints} total points</span>
        </div>

        <AnimatePresence>
          {questions.map((q, qIdx) => (
            <motion.div 
              key={qIdx}
              className={styles.questionCard}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className={styles.questionNum}>
                <span className="text-title-medium">Q{qIdx + 1}</span>
                {questions.length > 1 && (
                  <button onClick={() => removeQuestion(qIdx)} className={styles.removeBtn}>
                    <FiX />
                  </button>
                )}
              </div>
              
              <div className={styles.questionBody}>
                <textarea 
                  placeholder="Enter your question..."
                  value={q.questionText} 
                  onChange={e => updateQuestion(qIdx, 'questionText', e.target.value)} 
                  className={`${styles.textarea} text-body-medium`}
                  rows={2}
                />
                
                <div className={styles.questionMeta}>
                  <select 
                    value={q.type} 
                    onChange={e => updateQuestion(qIdx, 'type', e.target.value)}
                    className={`${styles.select} text-body-medium`}
                  >
                    <option value="mcq">Multiple Choice</option>
                    <option value="truefalse">True/False</option>
                    <option value="short">Short Answer</option>
                    <option value="essay">Essay</option>
                  </select>
                  
                  <div className={styles.pointsInput}>
                    <input 
                      type="number" 
                      value={q.points} 
                      onChange={e => updateQuestion(qIdx, 'points', Number(e.target.value))}
                      className={`${styles.input} text-body-medium`}
                      min={1}
                      max={100}
                    />
                    <span className="text-caption">pts</span>
                  </div>
                </div>
                
{q.type === 'mcq' && (
                  <div className={styles.optionsList}>
                    <p className="text-label-medium text-muted">Options</p>
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className={styles.optionRow}>
                        <span className={`${styles.optionMarker} text-label-medium`}>{String.fromCharCode(65 + oIdx)}</span>
                        <input 
                          placeholder={`Option ${oIdx + 1}`} 
                          value={opt} 
                          onChange={e => handleOptionChange(qIdx, oIdx, e.target.value)} 
                          className={`${styles.input} text-body-medium`}
                        />
                      </div>
                    ))}
                    <div className={styles.correctAnswer}>
                      <label className="text-label-medium text-success">Correct Answer (Select the correct option)</label>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                        {q.options.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => updateQuestion(qIdx, 'correctAnswerIndex', oIdx)}
                            className={`${styles.answerBtn} ${q.correctAnswerIndex === oIdx ? styles.selected : ''} text-label-medium`}
                          >
                            <span className={styles.answerBtnMarker}>
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            {opt || `Option ${oIdx + 1}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                
                {q.type === 'truefalse' && (
                  <div className={styles.trueFalse}>
                    <p className="text-label-medium text-muted">Correct Answer</p>
                    <div className={styles.tfButtons}>
                      {[0, 1].map(idx => (
                        <button
                          key={idx}
                          type="button"
                          className={`${styles.tfBtn} ${q.correctAnswerIndex === idx ? styles.active : ''} text-label-medium`}
                          onClick={() => updateQuestion(qIdx, 'correctAnswerIndex', idx)}
                        >
                          {q.options[idx]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                
                {(q.type === 'short' || q.type === 'essay') && (
                  <div className={styles.correctAnswer}>
                    <label className="text-label-medium text-success">Model Answer (for manual grading)</label>
                    <textarea 
                      placeholder="Enter expected answer..."
                      value={q.modelAnswer || ''} 
                      onChange={e => updateQuestion(qIdx, 'modelAnswer', e.target.value)} 
                      className={`${styles.textarea} text-body-medium`}
                      rows={2}
                    />
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        <div className={styles.actions}>
          <button className={`${styles.addBtn} text-label-medium`} onClick={addQuestion}>
            <FiPlus /> Add Question
          </button>
          <button 
            className={`${styles.saveBtn} text-label-medium`} 
            onClick={handleSubmit}
            disabled={saving}
          >
            <FiSave /> {saving ? 'Saving...' : 'Create Quiz'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default CreateQuiz;