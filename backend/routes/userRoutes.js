const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../modules/userSchema');
const jwt = require('jsonwebtoken');
const passport = require('passport');
const e = require('express');

router.post('/register', async (req, res) => {
    try {
        const { userName, email, password } = req.body;

        if (!userName || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: "User already exists with this email." });
        }

        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash(password.trim(), salt);

        user = new User({
            userName,
            email,
            password: hashPassword
        });

        await user.save();

        const auth_token = jwt.sign({ id: user._id }, process.env.JWT_TOKEN_SECRET_KEY);

        res.status(200).json({ message: "Account created successfully", auth_token });
    } catch (err) {
        console.error("Register Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
});


router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        let user = await User.findOne({ email });


        if (!user) {
            return res.status(400).json({ message: "Invalid  credentials" });
        }

        const isMatch = await bcrypt.compare(password.trim(), user.password);

     

        if (!isMatch) {

            return res.status(400).json({ message: "Invalid password credentials" });
        }

        const auth_token = jwt.sign({ id: user._id }, process.env.JWT_TOKEN_SECRET_KEY);

        res.status(200).json({ message: "Login successful", auth_token });
    } catch (err) {
        console.error("Login Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
});


router.get('/profile', passport.authenticate('jwt', { session: false }), async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.status(200).json({ user });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server Error" });
    }
});

module.exports = router;