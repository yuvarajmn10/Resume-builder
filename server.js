const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/resumedb', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});
const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => console.log('Connected to MongoDB'));

// Mongoose schema and model
const resumeSchema = new mongoose.Schema({
    fullName: String,
    email: String,
    phone: String,
    address: String,
    summary: String,
    jobTitle: String,
    company: String,
    workDuration: String,
    workDescription: String,
    degree: String,
    school: String,
    graduationYear: String,
    skills: String
}, { timestamps: true });

const Resume = mongoose.model('Resume', resumeSchema);

// Routes
app.post('/api/resume', async (req, res) => {
    try {
        const existing = await Resume.findOne({ email: req.body.email });
        if (existing) {
            await Resume.updateOne({ email: req.body.email }, req.body);
            res.json({ message: 'Resume updated successfully' });
        } else {
            const newResume = new Resume(req.body);
            await newResume.save();
            res.json({ message: 'Resume saved successfully' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/resume/:email', async (req, res) => {
    try {
        const resume = await Resume.findOne({ email: req.params.email });
        if (resume) {
            res.json(resume);
        } else {
            res.status(404).json({ error: 'Resume not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Fallback for SPA (Single Page Application)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
