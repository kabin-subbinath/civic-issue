const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path'); // A small typo was also fixed here
const bcrypt = require('bcryptjs');
const User = require('./models/user');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Route Imports ---
const authRoutes = require('./routes/authRoutes');
const issueRoutes = require('./routes/issueRoutes');
// V V V V This line is crucial V V V V
const adminRoutes = require('./routes/adminRoutes'); 

// --- Use Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
// V V V V This line connects your admin URLs to the server V V V V
app.use('/api/admin', adminRoutes);

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log('MongoDB connected successfully!');
    createDefaultAdmin();
})
.catch(err => console.error('MongoDB connection error:', err));

// --- Function to create default admin on startup ---
const createDefaultAdmin = async () => {
    try {
        const adminExists = await User.findOne({ username: 'admin' });
        if (!adminExists) {
            const hashedPassword = await bcrypt.hash('123456', 10);
            const adminUser = new User({
                name: 'Administrator',
                username: 'admin',
                email: 'admin@crowdcivic.com',
                password: hashedPassword,
                role: 'official'
            });
            await adminUser.save();
            console.log('Default admin user created successfully.');
        } else {
            console.log('Admin user already exists.');
        }
    } catch (error) {
        console.error('Error creating default admin:', error);
    }
};

// --- Start the Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});