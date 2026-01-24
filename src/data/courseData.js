// Department and Course data
export const departments = [
  { id: 'cs', name: 'Computer Science' },
  { id: 'it', name: 'Information Technology' },
  { id: 'se', name: 'Software Engineering' },
  { id: 'ds', name: 'Data Science' }
];

export const coursesByDepartment = {
  cs: [
    { id: 'cs101', name: 'Programming 101' },
    { id: 'cs201', name: 'Database Systems' },
    { id: 'cs301', name: 'Algorithms' },
    { id: 'cs401', name: 'Operating Systems' }
  ],
  it: [
    { id: 'it101', name: 'Network Fundamentals' },
    { id: 'it201', name: 'System Administration' },
    { id: 'it301', name: 'Cybersecurity Basics' },
    { id: 'it401', name: 'Cloud Computing' }
  ],
  se: [
    { id: 'se101', name: 'Software Design Patterns' },
    { id: 'se201', name: 'Agile Methodologies' },
    { id: 'se301', name: 'Software Testing' },
    { id: 'se401', name: 'DevOps Practices' }
  ],
  ds: [
    { id: 'ds101', name: 'Data Analysis with Python' },
    { id: 'ds201', name: 'Machine Learning Basics' },
    { id: 'ds301', name: 'Statistical Methods' },
    { id: 'ds401', name: 'Big Data Technologies' }
  ]
};

// Sample exam questions
export const sampleQuestions = [
  {
    id: 1,
    question: 'What is the primary purpose of a database management system?',
    options: [
      'To create websites',
      'To manage and organize data efficiently',
      'To design graphics',
      'To write code'
    ],
    correctAnswer: 1
  },
  {
    id: 2,
    question: 'Which of the following is a programming paradigm?',
    options: [
      'Object-Oriented Programming',
      'Database Management',
      'Network Security',
      'System Design'
    ],
    correctAnswer: 0
  },
  {
    id: 3,
    question: 'What does SQL stand for?',
    options: [
      'Simple Query Language',
      'Structured Query Language',
      'Standard Query Logic',
      'System Query Language'
    ],
    correctAnswer: 1
  },
  {
    id: 4,
    question: 'Which data structure uses LIFO principle?',
    options: [
      'Queue',
      'Array',
      'Stack',
      'Linked List'
    ],
    correctAnswer: 2
  },
  {
    id: 5,
    question: 'What is the time complexity of binary search?',
    options: [
      'O(n)',
      'O(n²)',
      'O(log n)',
      'O(1)'
    ],
    correctAnswer: 2
  }
];
