import Message from "../models/message_model.js";
import User from "../models/user_model.js";
import cloudinary from "../lib/cloudinary.js";

export const getUsersForSideBar = async (req, res) => {
    try {
        const loggedInUserId = req.user._id
        const filteredUsers = await User.find({
            _id: {$ne:loggedInUserId }
        }).select("-password")

        res.status(200).json(filteredUsers)
        
    } catch (error) {
        console.error("Error in getUsersForSideBar: ", error)
        res.status(500).json({error: "Internal server error."})
    }
}

export const getMessages = async (req, res) => {
    try {
        const { id: userToChatId} = req.params
        
        const myId = req.user._id

        const messages = await Message.find({
          $or: [
            {senderId: myId, receiverId: userToChatId},
            {senderId: userToChatId, receiverId: myId}
          ]
        })

        res.status(200).json(messages)
    } catch (error) {
        console.error("Error in getUsersForSideBar: ", error)
        res.status(500).json({error: "Internal server error."})
    }
}