const ConnectionModel = require('../models/ConnectionModel');

const sendConnectionRequest = async (req, res) => {
  try {
    const requesterId = req.user.id; // From your Auth Middleware (JWT)
    const { recipientId } = req.body; // Sent from Frontend

    // 1. Basic Validation
    if (requesterId === recipientId) {
      return res.status(400).json({ message: "You cannot connect with yourself." });
    }

    // 2. Check if connection already exists
    const existing = await ConnectionModel.findConnection(requesterId, recipientId);
    
    if (existing) {
      if (existing.status === 'pending') {
         return res.status(400).json({ message: "Request already pending." });
      }
      if (existing.status === 'accepted') {
         return res.status(400).json({ message: "You are already connected." });
      }
    }

    // 3. Send the Request
    const newConnection = await ConnectionModel.sendRequest(requesterId, recipientId);
    
    // 4. Emit a socket event to the recipient for real-time notification
    // The global `io` object is available from app.js
    // We emit to a room named after the recipient's user ID
    io.to(String(recipientId)).emit('new_request', newConnection);

    res.status(201).json({ 
      message: "Connection request sent!", 
      connection: newConnection 
    });

  } catch (err) {
    console.error("Connection Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

const getConnections = async (req, res) => {
  try {
    const userId = req.user.id;
    const connections = await ConnectionModel.getAcceptedConnections(userId);
    res.status(200).json(connections);
  } catch (err) {
    console.error("Get Connections Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

const getPendingRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const requests = await ConnectionModel.getPendingRequests(userId);
    res.status(200).json(requests);
  } catch (err) {
    console.error("Get Pending Requests Error:", err);
    res.status(500).json({ message: "Server error" });
  }
}; 

const respondToRequest = async (req, res) => {
  try {
    const recipientId = req.user.id;
    const { requesterId, action } = req.body; // action: 'accepted' or 'rejected'

    if (!requesterId || !['accepted', 'rejected'].includes(action)) {
      return res.status(400).json({ message: "Invalid request body." });
    }

    let result;
    if (action === 'rejected') {
      // If rejected, delete the connection row entirely.
      result = await ConnectionModel.deleteConnection(requesterId, recipientId);
    } else { // 'accepted'
      result = await ConnectionModel.updateConnectionStatus(requesterId, recipientId, action);
    }

    if (!result) {
      return res.status(404).json({ message: "Request not found or already handled." });
    }

    // Emit a socket event to the original requester to notify them of the status change
    // The frontend listens for 'request_update' to refresh the notification count
    io.to(String(requesterId)).emit('request_update', result);

    res.status(200).json({ message: `Request ${action}.`, connection: result });

  } catch (err) {
    console.error("Respond to Request Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { sendConnectionRequest, getConnections, getPendingRequests, respondToRequest };