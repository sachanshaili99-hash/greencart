import express from 'express';
import {
    forgotPassword,
    isAuth,
    login,
    logout,
    register,
    resetPassword,
} from '../controllers/userController.js';
import authUser from '../middlewares/authUser.js';

const userRouter = express.Router();

userRouter.post('/register', register);
userRouter.post('/login', login);
userRouter.post('/forgot-password', forgotPassword);
userRouter.post('/reset-password', resetPassword);
userRouter.get('/is-auth', authUser, isAuth);
userRouter.post('/logout', logout);

export default userRouter;
