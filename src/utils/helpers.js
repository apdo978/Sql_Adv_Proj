/**
 * Format time from seconds to MM:SS
 * @param {number} seconds - Time in seconds
 * @returns {string} Formatted time string
 */
export const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Calculate percentage
 * @param {number} value - Current value
 * @param {number} total - Total value
 * @returns {number} Percentage
 */
export const calculatePercentage = (value, total) => {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
};

/**
 * Get grade based on percentage
 * @param {number} percentage - Score percentage
 * @returns {string} Grade letter
 */
export const getGrade = (percentage) => {
  if (percentage >= 90) return 'A+';
  if (percentage >= 85) return 'A';
  if (percentage >= 80) return 'B+';
  if (percentage >= 75) return 'B';
  if (percentage >= 70) return 'C+';
  if (percentage >= 65) return 'C';
  if (percentage >= 60) return 'D';
  return 'F';
};

/**
 * Check if user passed the exam
 * @param {number} percentage - Score percentage
 * @param {number} passingScore - Passing score threshold (default 60)
 * @returns {boolean}
 */
export const isPassed = (percentage, passingScore = 60) => {
  return percentage >= passingScore;
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean}
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string}
 */
export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Format date to readable string
 * @param {string|Date} date - Date to format
 * @returns {string}
 */
export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Get user from localStorage
 * @returns {object|null}
 */
export const getStoredUser = () => {
  try {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  } catch {
    return null;
  }
};

/**
 * Store user in localStorage
 * @param {object} user - User data to store
 */
export const setStoredUser = (user) => {
  localStorage.setItem('user', JSON.stringify(user));
};

/**
 * Remove user from localStorage
 */
export const removeStoredUser = () => {
  localStorage.removeItem('user');
};

/**
 * Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function}
 */
export const debounce = (func, wait = 300) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
};

/**
 * Get initials from name
 * @param {string} name - Full name
 * @returns {string} Initials
 */
export const getInitials = (name) => {
  if (!name) return '';
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Convert answers object to comma-separated string for API submission
 * @param {Object} answers - Object with questionId: selectedLabel pairs
 * @param {Array} questions - Array of question objects
 * @returns {string} Comma-separated answers string
 */
export const formatAnswersForSubmission = (answers, questions) => {
  return questions.map(q => {
    const answer = answers[q.questionid];
    // Handle empty answers
    if (!answer) return '';
    return answer;
  }).join(',');
};

/**
 * Group raw question data by questiontext (API returns multiple rows per question for choices)
 * For MCQ: groups all choices under one question
 * For TF: creates True/False choices
 * @param {Array} rawQuestions - Raw questions array from API
 * @returns {Array} Grouped questions with choices array
 */
export const groupQuestionsByChoices = (rawQuestions) => {
  const grouped = {};
  let questionIndex = 0;
  
  rawQuestions.forEach(row => {
    // Use questiontext as unique key since API doesn't provide questionid
    const key = row.questiontext;
    
    if (!grouped[key]) {
      questionIndex++;
      grouped[key] = {
        questionid: row.questionid || questionIndex, // Use index if no id provided
        questiontext: row.questiontext,
        questiontype: row.questiontype,
        degree: row.degree || 10, // Default degree if not provided
        choices: []
      };
      
      // For True/False questions, add T and F choices
      if (row.questiontype === 'TF') {
        grouped[key].choices = [
          { label: 'T', text: 'True' },
          { label: 'F', text: 'False' }
        ];
      }
    }
    
    // For MCQ, add the choice if it exists
    if (row.questiontype === 'MCQ' && row.choicelabel && row.choicetext) {
      // Check if choice already exists to avoid duplicates
      const exists = grouped[key].choices.some(c => c.label === row.choicelabel);
      if (!exists) {
        grouped[key].choices.push({
          label: row.choicelabel.toUpperCase(), // Normalize to uppercase
          text: row.choicetext
        });
      }
    }
  });
  
  // Sort choices by label (A, B, C, D or T, F)
  Object.values(grouped).forEach(q => {
    q.choices.sort((a, b) => a.label.localeCompare(b.label));
  });
  
  return Object.values(grouped);
};

/**
 * Calculate remaining time from server timestamp
 * @param {string} startedAt - ISO timestamp when exam started
 * @param {number} timeLimitMinutes - Time limit in minutes (default 15)
 * @returns {number} Remaining time in seconds
 */
export const calculateRemainingTime = (startedAt, timeLimitMinutes = 15) => {
  const startTime = new Date(startedAt).getTime();
  const endTime = startTime + (timeLimitMinutes * 60 * 1000);
  const now = Date.now();
  return Math.max(0, Math.floor((endTime - now) / 1000));
};

/**
 * Get grade color based on score
 * @param {number} grade - Grade percentage
 * @returns {string} Tailwind color class
 */
export const getGradeColor = (grade) => {
  if (grade >= 70) return 'text-green-600';
  if (grade >= 50) return 'text-yellow-600';
  return 'text-red-600';
};

/**
 * Get grade background color based on score
 * @param {number} grade - Grade percentage
 * @returns {string} Tailwind background color class
 */
export const getGradeBgColor = (grade) => {
  if (grade >= 70) return 'bg-green-100';
  if (grade >= 50) return 'bg-yellow-100';
  return 'bg-red-100';
};

/**
 * Get grade label based on percentage
 * @param {number} percentage - Score percentage
 * @returns {string} Grade label
 */
export const getGradeLabel = (percentage) => {
  if (percentage >= 90) return 'Excellent';
  if (percentage >= 70) return 'Good';
  if (percentage >= 50) return 'Fair';
  return 'Poor';
};
