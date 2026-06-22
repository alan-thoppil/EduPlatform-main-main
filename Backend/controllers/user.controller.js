import User from '../models/User.js';
import { upload } from '../config/cloudinary.js';

// @desc    Update user profile
// @route   PUT /api/users/profile/:id
// @access  Private
export const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            user.fullName = req.body.fullName || user.fullName;
            user.mobile = req.body.mobile || user.mobile;
            user.gender = req.body.gender || user.gender;

            if (req.file) {
                user.avatar = req.file.path;
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                fullName: updatedUser.fullName,
                email: updatedUser.email,
                mobile: updatedUser.mobile,
                gender: updatedUser.gender,
                role: updatedUser.role,
                avatar: updatedUser.avatar,
                token: req.body.token
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error("Update Profile Error:", error);
        res.status(500).json({ message: error.message });
    }
};

export const getUserProfile = async (req, res) => {
    res.send("Profile fetch implemented");
};

// @desc    Block or unblock a user temporarily
// @route   PUT /api/users/:userId/block
// @access  Private (Mentor or Admin)
export const blockUser = async (req, res) => {
    try {
        const { blockedUntil, reason } = req.body;
        const user = await User.findById(req.params.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.blockedUntil = blockedUntil ? new Date(blockedUntil) : null;
        user.blockReason = reason || null;
        await user.save();

        res.json({ message: blockedUntil ? `User blocked until ${blockedUntil}` : 'User unblocked', user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
