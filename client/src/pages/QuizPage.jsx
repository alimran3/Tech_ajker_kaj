import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchQuiz, submitQuiz, clearQuiz } from '../store/slices/quizSlice';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiSend } from 'react-icons/fi';
import { FaGlassCheers, FaFistRaised } from 'react-icons/fa';
import styles from './QuizPage.module.css';

const QuizPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentQuiz, lastSubmission, loading } = useSelector(state => state.quiz);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    dispatch(fetchQuiz(id));
    return () => dispatch(clearQuiz());
  }, [id, dispatch]);

  useEffect(() => {
    if (currentQuiz?.timeLimit && !submitted) {
      setTimeLeft(currentQuiz.timeLimit * 60);
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) { clearInterval(timer); handleSubmit(); return 0; }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    } else if (!currentQuiz?.timeLimit) {
      setTimeLeft(null);
    }
  }, [currentQuiz, submitted]);

  const handleAnswer = (questionIndex, value) => {
    setAnswers(prev => ({ ...prev, [questionIndex]: value }));
  };

  const handleSubmit = () => {
    if (!currentQuiz) return;
    const answersArray = currentQuiz.questions.map((_, i) => answers[i] !== undefined ? answers[i] : null);
    dispatch(submitQuiz({ quizId: currentQuiz._id, answers: answersArray }));
    setSubmitted(true);
  };

  const getProgress = () => {
    if (!currentQuiz) return 0;
    return Math.round((Object.keys(answers).length / currentQuiz.questions.length) * 100);
  };

  const getTotalPoints = () => {
    if (!currentQuiz) return 0;
    return currentQuiz.questions.reduce((sum, q) => sum + (q.points || 10), 0);
  };

  const formatTime = (seconds) => {
    if (seconds === null) return 'No limit';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading || !currentQuiz) {
    return <div className={styles.loading}>Loading quiz...</div>;
  }

  if (lastSubmission) {
    const score = lastSubmission.score || 0;
    const total = getTotalPoints();
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const passed = percentage >= 50;
    const circumference = 283;
    const offset = circumference - (percentage / 100) * circumference;

    return (
      <div className={`${styles.resultPage} text-center`}>
        <motion.div
          className={styles.resultCard}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className={`${styles.resultIcon} ${passed ? styles.pass : styles.fail}`}>
            <span style={{ fontSize: 36 }}>{passed ? <FaGlassCheers /> : <FaFistRaised />}</span>
          </div>

          <h2 className="text-display-small">{passed ? 'Congratulations!' : 'Keep Trying!'}</h2>
          <p className={`${styles.resultSubtitle} text-body-medium`}>
            {passed ? 'You passed the quiz!' : 'Better luck next time!'}
          </p>

          <div className={styles.scoreCircle}>
            <svg viewBox="0 0 100 100">
              <circle className={styles.scoreBg} cx="50" cy="50" r="45" />
              <circle
                className={styles.scoreFill}
                cx="50" cy="50" r="45"
                strokeDashoffset={offset}
              />
            </svg>
            <div className={styles.scoreText}>
              <span className={styles.scoreValue}>{percentage}%</span>
            </div>
          </div>

          <div className={styles.scoreDetails}>
            <div className={styles.detailItem}>
              <span>{score}</span>
              <label>Score</label>
            </div>
            <div className={styles.detailItem}>
              <span>{total}</span>
              <label>Total</label>
            </div>
            <div className={styles.detailItem}>
              <span>{currentQuiz.questions.length}</span>
              <label>Questions</label>
            </div>
          </div>

          <button className={`${styles.backBtn} text-label-medium`} onClick={() => navigate('/quiz/available')}>
            <FiArrowLeft /> Back to Quizzes
          </button>
        </motion.div>
      </div>
    );
  }

  const question = currentQuiz.questions[currentQuestion];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className={styles.page}>
      <motion.div
        className={styles.header}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <button className={`${styles.backBtn} text-label-medium`} onClick={() => navigate('/quiz/available')}>
          <FiArrowLeft size={16} /> Back
        </button>

        {timeLeft !== null && (
          <div className={`${styles.timer} ${timeLeft < 60 ? styles.timerUrgent : ''}`}>
            ⏱ {formatTime(timeLeft)}
          </div>
        )}

        <div className={styles.progress}>
          <span>{answeredCount}/{currentQuiz.questions.length} answered</span>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${getProgress()}%` }} />
          </div>
        </div>
      </motion.div>

      <div className={styles.quizCard}>
        <div className={styles.questionNav}>
          {currentQuiz.questions.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentQuestion(i)}
              className={[
                styles.navDot,
                i === currentQuestion ? styles.active : '',
                answers[i] !== undefined && i !== currentQuestion ? styles.answered : ''
              ].join(' ')}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            className={styles.questionCard}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.15 }}
          >
            <div className={styles.questionHeader}>
              <span className={`${styles.questionNumber} text-caption`}>
                Question {currentQuestion + 1} of {currentQuiz.questions.length}
              </span>
              <span className={`${styles.questionPoints} text-caption`}>{question.points || 10} pts</span>
            </div>

            <p className={`${styles.questionText} text-title-large`}>{question.questionText}</p>

            {(question.type === 'mcq' || question.type === 'truefalse') && question.options && (
              <div className={styles.options}>
                {question.options.map((opt, i) => (
                  <label
                    key={i}
                    className={`${styles.option} ${answers[currentQuestion] === i ? styles.selected : ''}`}
                  >
                    <input
                      type="radio"
                      name={`q-${currentQuestion}`}
                      value={i}
                      checked={answers[currentQuestion] === i}
                      onChange={() => handleAnswer(currentQuestion, i)}
                    />
                    <span className={styles.optionMarker}>{String.fromCharCode(65 + i)}</span>
                    <span className={styles.optionText}>{opt}</span>
                  </label>
                ))}
              </div>
            )}

            {(question.type === 'short' || question.type === 'essay') && (
              <textarea
                className={styles.textarea}
                value={answers[currentQuestion] || ''}
                onChange={(e) => handleAnswer(currentQuestion, e.target.value)}
                placeholder="Type your answer here..."
              />
            )}
          </motion.div>
        </AnimatePresence>

        <div className={styles.navigation}>
          <button
            className={styles.navButton}
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
          >
            <FiChevronLeft /> Previous
          </button>

          {currentQuestion === currentQuiz.questions.length - 1 ? (
            <button className={`${styles.submitBtn} text-label-medium`} onClick={handleSubmit}>
              <FiSend size={15} /> Submit Quiz
            </button>
          ) : (
            <button
              className={`${styles.submitBtn} text-label-medium`}
              onClick={() => setCurrentQuestion(Math.min(currentQuiz.questions.length - 1, currentQuestion + 1))}
            >
              Next <FiChevronRight />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizPage;
