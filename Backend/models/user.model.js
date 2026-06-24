import mongoose from 'mongoose';
const userSchema= new mongoose.Schema({
     username: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        minlength: [1, 'Name must be at least 1 character long']
    },
     password:
    {
        type: String,
        required: true,
        minlength: [5,'password must be at least 5 characters long'] 
    }
});
const users = mongoose.model('users',userSchema);
export {users};