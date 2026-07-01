const express = require("express");
const User = require("../db/userModel");
const router = express.Router();

router.post("/login", async (request, response) => {
  const login_name = request.body.login_name;

  try {
    const user = await User.findOne({ login_name: login_name });
    
    if (!user) {
      return response.status(400).send("Login failed: User not found");
    }

    request.session.user = user;

    response.status(200).send({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name
    });

  } catch (err) {
    response.status(500).send("Internal Server Error");
  }
});


router.post("/logout", (request, response) => {
  if (!request.session.user) {
    return response.status(400).send("Not logged in");
  }
  
  request.session.destroy((err) => {
    if (err) {
      return response.status(500).send("Error logging out");
    }
    response.status(200).json({ message: "Logged out successfully" });
  });
});

module.exports = router;
