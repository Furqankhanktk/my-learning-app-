import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { nanoid } from 'nanoid';
import { lmsData as initialLmsData } from './lmsData.js'; // Import initial LMS data
import 'dotenv/config'; // Load environment variables
// NOTE: AI chat feature removed. Previously used Google GenAI client.

// --- Database Setup ---
const adapter = new JSONFile('db.json');
const defaultData = { users: [], curriculum: {} }; // Added curriculum default
const db = new Low(adapter, defaultData);
await db.read();

// --- Express App Setup ---
const app = express();
const PORT = process.env.PORT || 5000;

// Best practice: Configure CORS to allow requests only from your frontend's origin in production.
// For development, allowing all is fine.
app.use(cors());
app.use(express.json());

// Short-circuit any AI-related requests: AI chat feature removed
app.use((req, res, next) => {
  if (req.path && req.path.startsWith('/api/ai')) {
    return res.status(410).json({ message: 'AI chat feature has been removed from the backend.' });
  }
  next();
});

// --- Middleware: Authenticate Token ---
// This middleware verifies the JWT from the request header
// and attaches the user payload to the request.
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

  if (token == null) {
    return res.status(401).json({ message: 'Authentication token required.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      // Best practice: Distinguish between expired token and invalid token for better client handling
      return res.status(403).json({ message: 'Invalid or expired token.' });
    }
    req.user = decoded.user; // Attach user information (id, role) to the request
    next(); // Pass control to the next handler
  });
};

// --- Middleware: Authorize Roles (Role-Based Access Control) ---
// This middleware checks if the authenticated user has one of the allowed roles.
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({ message: 'Not authorized: User role not found.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: You do not have the required permissions.' });
    }
    next();
  };
};


// --- JWT Secret ---
// In a production environment, this MUST be a complex secret stored securely in an environment variable.
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-that-is-long-and-secure';

// --- API Routes ---

// As a best practice, API logic should be in separate controller files.
// For this prototype, we'll keep it in server.js for simplicity.

const authRouter = express.Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new user. In a real app, this would be a protected admin-only route.
 */
authRouter.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // --- Input Validation ---
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    if (!['student', 'teacher', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role specified.' });
    }

    // --- Check for existing user ---
    await db.read(); // Ensure we have the latest data
    const existingUser = db.data.users.find(u => u.email === email);
    if (existingUser) {
      return res.status(409).json({ message: 'User with this email already exists.' });
    }

    // --- Password Hashing ---
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // --- Create and Store New User ---
    const newUser = {
      id: nanoid(),
      name,
      email,
      password: hashedPassword,
      role,
    };

    db.data.users.push(newUser);
    await db.write();

    // --- Respond ---
    // Do not send the password back in the response
    res.status(201).json({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    });

  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

/**
 * @route POST /api/auth/login
 * @desc Authenticate a user and return a JWT.
 */
authRouter.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // --- Input Validation ---
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // --- Find User ---
    await db.read();
    const user = db.data.users.find(u => u.email === email);
    if (!user) {
      // Security best practice: Use a generic error message to prevent email enumeration.
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // --- Validate Password ---
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // --- Generate JWT ---
    const payload = {
      user: {
        id: user.id,
        role: user.role,
      },
    };

    jwt.sign(
      payload,
      JWT_SECRET,
      { expiresIn: '1h' }, // Best practice: Use a reasonable expiration time.
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

app.use('/api/auth', authRouter);

/**
 * @route GET /api/users
 * @desc Get all users (Admin only).
 * @access Private (Admin)
 */
app.get('/api/users', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    await db.read();
    // Security best practice: Never send hashed passwords to the client.
    const users = db.data.users.map(({ password, ...user }) => user);
    res.json(users);
  } catch (error) {
    console.error('Fetch Users Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// --- Curriculum API Routes ---
const curriculumRouter = express.Router();

/**
 * Helper function to retrieve curriculum data safely.
 * Handles cases where data might not be initialized or structure is missing.
 */
const getCurriculumData = async () => {
  await db.read();
  if (!db.data.curriculum || Object.keys(db.data.curriculum).length === 0) {
    // If curriculum is empty, initialize it with default data
    db.data.curriculum = initialLmsData;
    await db.write();
    console.log('Curriculum data initialized from lmsData.js');
  }
  return db.data.curriculum;
};

// --- GET Endpoints ---

/**
 * @route GET /api/curriculum/grades
 * @desc Get all grades
 * @access Private (Admin, Teacher, Student)
 */
curriculumRouter.get('/grades', authenticateToken, authorizeRoles('admin', 'teacher', 'student'), async (req, res) => {
  try {
    const curriculum = await getCurriculumData();
    res.json(curriculum.grades);
  } catch (error) {
    console.error('Error fetching grades:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

curriculumRouter.get('/subjects/:gradeId', authenticateToken, authorizeRoles('admin', 'teacher', 'student'), async (req, res) => {
  try {
    const { gradeId } = req.params;
    const curriculum = await getCurriculumData();
    const subjects = curriculum.subjects[gradeId] || [];
    res.json(subjects);
  } catch (error) {
    console.error('Error fetching subjects:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

/**
 * @route GET /api/curriculum/chapters/:subjectId
 * @desc Get chapters for a specific subject
 * @access Private (Admin, Teacher, Student)
 */
curriculumRouter.get('/chapters/:subjectId', authenticateToken, authorizeRoles('admin', 'teacher', 'student'), async (req, res) => {
  try {
    const { subjectId } = req.params;
    const curriculum = await getCurriculumData();
    const chapters = curriculum.chapters[subjectId] || [];
    res.json(chapters);
  } catch (error) {
    console.error('Error fetching chapters:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

/**
 * @route GET /api/curriculum/topics/:chapterId
 * @desc Get topics for a specific chapter
 * @access Private (Admin, Teacher, Student)
 */
curriculumRouter.get('/topics/:chapterId', authenticateToken, authorizeRoles('admin', 'teacher', 'student'), async (req, res) => {
  try {
    const { chapterId } = req.params;
    const curriculum = await getCurriculumData();
    const topics = curriculum.topics[chapterId] || [];
    res.json(topics);
  } catch (error) {
    console.error('Error fetching topics:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// --- POST Endpoints ---

/**
 * @route POST /api/curriculum/grade
 * @desc Add a new grade
 * @access Private (Admin, Teacher)
 */
curriculumRouter.post('/grade', authenticateToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
  try {
    const { name, icon } = req.body; // icon as string name

    if (!name) {
      return res.status(400).json({ message: 'Grade name is required.' });
    }

    await db.read();
    const curriculum = db.data.curriculum;

    const newGrade = { id: nanoid(), name, icon: icon || 'FaBook' }; // Default icon
    curriculum.grades.push(newGrade);
    
    // Initialize empty subjects for this grade
    if (!curriculum.subjects[newGrade.id]) {
        curriculum.subjects[newGrade.id] = [];
    }
    
    await db.write();
    res.status(201).json(newGrade);
  } catch (error) {
    console.error('Error adding grade:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

/**
 * @route POST /api/curriculum/subject
 * @desc Add a new subject to a grade
 * @access Private (Admin, Teacher)
 */
curriculumRouter.post('/subject', authenticateToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
  try {
    const { name, icon, gradeId } = req.body;

    if (!name || !gradeId) {
      return res.status(400).json({ message: 'Subject name and gradeId are required.' });
    }

    await db.read();
    const curriculum = db.data.curriculum;
    
    // Ensure the subjects array exists for the grade
    if (!curriculum.subjects[gradeId]) {
      curriculum.subjects[gradeId] = [];
    }

    const newSubject = { id: nanoid(), name, icon: icon || 'FaBook' };
    curriculum.subjects[gradeId].push(newSubject);
    
    if (!curriculum.chapters[newSubject.id]) {
        curriculum.chapters[newSubject.id] = [];
    }

    await db.write();
    res.status(201).json(newSubject);
  } catch (error) {
    console.error('Error adding subject:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

/**
 * @route POST /api/curriculum/chapter
 * @desc Add a new chapter to a subject
 * @access Private (Admin, Teacher)
 */
curriculumRouter.post('/chapter', authenticateToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
  try {
    const { name, subjectId } = req.body;

    if (!name || !subjectId) {
      return res.status(400).json({ message: 'Chapter name and subjectId are required.' });
    }

    await db.read();
    const curriculum = db.data.curriculum;

    // Ensure the chapters array exists for the subject
    if (!curriculum.chapters[subjectId]) {
      curriculum.chapters[subjectId] = [];
    }

    const newChapter = { id: nanoid(), name };
    curriculum.chapters[subjectId].push(newChapter);

    if (!curriculum.topics[newChapter.id]) {
        curriculum.topics[newChapter.id] = [];
    }

    await db.write();
    res.status(201).json(newChapter);
  } catch (error) {
    console.error('Error adding chapter:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

/**
 * @route POST /api/curriculum/topic
 * @desc Add a new topic to a chapter
 * @access Private (Admin, Teacher)
 */
curriculumRouter.post('/topic', authenticateToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
  try {
    const { name, video, pdf, chapterId } = req.body;

    if (!name || !chapterId) {
      return res.status(400).json({ message: 'Topic name and chapterId are required.' });
    }

    await db.read();
    const curriculum = db.data.curriculum;

    // Ensure the topics array exists for the chapter
    if (!curriculum.topics[chapterId]) {
      curriculum.topics[chapterId] = [];
    }

    const newTopic = { id: nanoid(), name, video: video || '', pdf: pdf || '' };
    curriculum.topics[chapterId].push(newTopic);

    await db.write();
    res.status(201).json(newTopic);
  } catch (error) {
    console.error('Error adding topic:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// --- PUT Endpoints --- (Update)

/**
 * @route PUT /api/curriculum/grade/:id
 * @desc Update a grade
 * @access Private (Admin, Teacher)
 */
curriculumRouter.put('/grade/:id', authenticateToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, icon } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Grade name is required.' });
    }

    await db.read();
    const curriculum = db.data.curriculum;
    const gradeIndex = curriculum.grades.findIndex(g => g.id === id);

    if (gradeIndex === -1) {
      return res.status(404).json({ message: 'Grade not found.' });
    }

    curriculum.grades[gradeIndex] = { ...curriculum.grades[gradeIndex], name, icon: icon || curriculum.grades[gradeIndex].icon };
    await db.write();
    res.json(curriculum.grades[gradeIndex]);
  } catch (error) {
    console.error('Error updating grade:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

/**
 * @route PUT /api/curriculum/subject/:id
 * @desc Update a subject
 * @access Private (Admin, Teacher)
 */
curriculumRouter.put('/subject/:id', authenticateToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
    try {
      const { id } = req.params;
      const { name, icon, gradeId } = req.body; // gradeId is needed to find the correct subject array
  
      if (!name || !gradeId) {
        return res.status(400).json({ message: 'Subject name and gradeId are required.' });
      }
  
      await db.read();
      const curriculum = db.data.curriculum;
      const subjectsForGrade = curriculum.subjects[gradeId];
  
      if (!subjectsForGrade) {
        return res.status(404).json({ message: 'Grade not found for this subject.' });
      }
  
      const subjectIndex = subjectsForGrade.findIndex(s => s.id === id);
  
      if (subjectIndex === -1) {
        return res.status(404).json({ message: 'Subject not found.' });
      }
  
      subjectsForGrade[subjectIndex] = { ...subjectsForGrade[subjectIndex], name, icon: icon || subjectsForGrade[subjectIndex].icon };
      await db.write();
      res.json(subjectsForGrade[subjectIndex]);
    } catch (error) {
      console.error('Error updating subject:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
});

/**
 * @route PUT /api/curriculum/chapter/:id
 * @desc Update a chapter
 * @access Private (Admin, Teacher)
 */
curriculumRouter.put('/chapter/:id', authenticateToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
    try {
      const { id } = req.params;
      const { name, subjectId } = req.body; // subjectId is needed to find the correct chapter array
  
      if (!name || !subjectId) {
        return res.status(400).json({ message: 'Chapter name and subjectId are required.' });
      }
  
      await db.read();
      const curriculum = db.data.curriculum;
      const chaptersForSubject = curriculum.chapters[subjectId];
  
      if (!chaptersForSubject) {
        return res.status(404).json({ message: 'Subject not found for this chapter.' });
      }
  
      const chapterIndex = chaptersForSubject.findIndex(c => c.id === id);
  
      if (chapterIndex === -1) {
        return res.status(404).json({ message: 'Chapter not found.' });
      }
  
      chaptersForSubject[chapterIndex] = { ...chaptersForSubject[chapterIndex], name };
      await db.write();
      res.json(chaptersForSubject[chapterIndex]);
    } catch (error) {
      console.error('Error updating chapter:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
});

/**
 * @route PUT /api/curriculum/topic/:id
 * @desc Update a topic
 * @access Private (Admin, Teacher)
 */
curriculumRouter.put('/topic/:id', authenticateToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
    try {
      const { id } = req.params;
      const { name, video, pdf, chapterId } = req.body; // chapterId is needed to find the correct topic array
  
      if (!name || !chapterId) {
        return res.status(400).json({ message: 'Topic name and chapterId are required.' });
      }
  
      await db.read();
      const curriculum = db.data.curriculum;
      const topicsForChapter = curriculum.topics[chapterId];
  
      if (!topicsForChapter) {
        return res.status(404).json({ message: 'Chapter not found for this topic.' });
      }
  
      const topicIndex = topicsForChapter.findIndex(t => t.id === id);
  
      if (topicIndex === -1) {
        return res.status(404).json({ message: 'Topic not found.' });
      }
  
      topicsForChapter[topicIndex] = { ...topicsForChapter[topicIndex], name, video: video || '', pdf: pdf || '' };
      await db.write();
      res.json(topicsForChapter[topicIndex]);
    } catch (error) {
      console.error('Error updating topic:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
});

// --- DELETE Endpoints ---

// Helper to recursively delete child elements
const deleteSubjectAndChildren = (curriculum, subjectId) => {
    const chaptersToDelete = curriculum.chapters[subjectId] || [];
    chaptersToDelete.forEach(chapter => {
        const topicsToDelete = curriculum.topics[chapter.id] || [];
        topicsToDelete.forEach(topic => {
            delete curriculum.topics[topic.id]; // Delete topic data
        });
        delete curriculum.chapters[chapter.id]; // Delete chapter data
    });
    delete curriculum.subjects[subjectId]; // Delete subject data
};

const deleteChapterAndChildren = (curriculum, chapterId) => {
    const topicsToDelete = curriculum.topics[chapterId] || [];
    topicsToDelete.forEach(topic => {
        delete curriculum.topics[topic.id]; // Delete topic data
    });
    delete curriculum.chapters[chapterId]; // Delete chapter data
};


/**
 * @route DELETE /api/curriculum/grade/:id
 * @desc Delete a grade and its associated subjects, chapters, and topics
 * @access Private (Admin, Teacher)
 */
curriculumRouter.delete('/grade/:id', authenticateToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
    try {
        const { id } = req.params;
        await db.read();
        const curriculum = db.data.curriculum;

        const gradeIndex = curriculum.grades.findIndex(g => g.id === id);
        if (gradeIndex === -1) {
            return res.status(404).json({ message: 'Grade not found.' });
        }

        // Delete associated subjects and their children
        const subjectsToDelete = curriculum.subjects[id] || [];
        subjectsToDelete.forEach(subject => {
            deleteSubjectAndChildren(curriculum, subject.id);
        });
        
        // Remove grade from grades array
        curriculum.grades.splice(gradeIndex, 1);
        // Remove subjects entry for this grade
        delete curriculum.subjects[id];

        await db.write();
        res.json({ message: 'Grade and associated data deleted successfully.' });
    } catch (error) {
        console.error('Error deleting grade:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

/**
 * @route DELETE /api/curriculum/subject/:id
 * @desc Delete a subject and its associated chapters and topics
 * @access Private (Admin, Teacher)
 */
curriculumRouter.delete('/subject/:id', authenticateToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
    try {
        const { id } = req.params;
        const { gradeId } = req.body; // Need gradeId to find parent subject array

        if (!gradeId) {
            return res.status(400).json({ message: 'gradeId is required to delete a subject.' });
        }

        await db.read();
        const curriculum = db.data.curriculum;

        const subjectsForGrade = curriculum.subjects[gradeId];
        if (!subjectsForGrade) {
            return res.status(404).json({ message: 'Grade not found for this subject.' });
        }

        const subjectIndex = subjectsForGrade.findIndex(s => s.id === id);
        if (subjectIndex === -1) {
            return res.status(404).json({ message: 'Subject not found.' });
        }

        // Delete associated chapters and their children
        deleteSubjectAndChildren(curriculum, id);
        
        // Remove subject from subjects array for its grade
        subjectsForGrade.splice(subjectIndex, 1);

        await db.write();
        res.json({ message: 'Subject and associated data deleted successfully.' });
    } catch (error) {
        console.error('Error deleting subject:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

/**
 * @route DELETE /api/curriculum/chapter/:id
 * @desc Delete a chapter and its associated topics
 * @access Private (Admin, Teacher)
 */
curriculumRouter.delete('/chapter/:id', authenticateToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
    try {
        const { id } = req.params;
        const { subjectId } = req.body; // Need subjectId to find parent chapter array

        if (!subjectId) {
            return res.status(400).json({ message: 'subjectId is required to delete a chapter.' });
        }

        await db.read();
        const curriculum = db.data.curriculum;

        const chaptersForSubject = curriculum.chapters[subjectId];
        if (!chaptersForSubject) {
            return res.status(404).json({ message: 'Subject not found for this chapter.' });
        }

        const chapterIndex = chaptersForSubject.findIndex(c => c.id === id);
        if (chapterIndex === -1) {
            return res.status(404).json({ message: 'Chapter not found.' });
        }

        // Delete associated topics
        deleteChapterAndChildren(curriculum, id);
        
        // Remove chapter from chapters array for its subject
        chaptersForSubject.splice(chapterIndex, 1);

        await db.write();
        res.json({ message: 'Chapter and associated data deleted successfully.' });
    } catch (error) {
        console.error('Error deleting chapter:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

/**
 * @route DELETE /api/curriculum/topic/:id
 * @desc Delete a topic
 * @access Private (Admin, Teacher)
 */
curriculumRouter.delete('/topic/:id', authenticateToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
    try {
        const { id } = req.params;
        const { chapterId } = req.body; // Need chapterId to find parent topic array

        if (!chapterId) {
            return res.status(400).json({ message: 'chapterId is required to delete a topic.' });
        }

        await db.read();
        const curriculum = db.data.curriculum;

        const topicsForChapter = curriculum.topics[chapterId];
        if (!topicsForChapter) {
            return res.status(404).json({ message: 'Chapter not found for this topic.' });
        }

        const topicIndex = topicsForChapter.findIndex(t => t.id === id);
        if (topicIndex === -1) {
            return res.status(404).json({ message: 'Topic not found.' });
        }

        topicsForChapter.splice(topicIndex, 1);
        await db.write();
        res.json({ message: 'Topic deleted successfully.' });
    } catch (error) {
        console.error('Error deleting topic:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});



app.use('/api/curriculum', curriculumRouter);

// AI chat feature removed: respond with 410 for any /api/ai requests so frontend receives a clear message
app.use('/api/ai', (req, res) => {
  res.status(410).json({ message: 'AI chat feature has been removed from the backend.' });
});


// --- Server Initialization ---
app.listen(PORT, async () => {
  // As a security best practice, we should hash any plain-text passwords on startup.
  // This is a one-time operation for the pre-populated admin user.
  // Best practice: Ensure this only runs once or when an explicit reset is desired.
  await db.read();
  const adminUser = db.data.users.find(u => u.email === 'admin@example.com');
  if (adminUser && adminUser.password === 'placeholder_for_hashed_password') {
    const salt = await bcrypt.genSalt(10);
    adminUser.password = await bcrypt.hash('admin123', salt); // Default password: admin123
    await db.write();
    console.log('Admin user password has been hashed. Default password: admin123');
  }

  // Initialize curriculum data if empty
  if (!db.data.curriculum || Object.keys(db.data.curriculum).length === 0) {
    db.data.curriculum = initialLmsData;
    await db.write();
    console.log('Curriculum data initialized from lmsData.js');
  }


  console.log(`Backend server is running on http://localhost:${PORT}`);
});