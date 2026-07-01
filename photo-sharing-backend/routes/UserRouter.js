const express = require("express");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const { request } = require("express");
const router = express.Router();

router.post("/", async (request, response) => {
  const { login_name, password, first_name, last_name, location, description, occupation } = request.body;
  if (!login_name || !password || !first_name || !last_name) {
    return response.status(400).send("Thieu thong tin bat buoc");
  }
  try {
    const existingUser = await User.findOne({ login_name: login_name });
    if (existingUser) {
      return response.status(400).send("Ten dang nhap da ton tai");
    }
    const newUser = await User.create({
      login_name: login_name,
      password: password,
      first_name: first_name,
      last_name: last_name,
      location: location || "",
      description: description || "",
      occupation: occupation || ""
    })

    response.status(200).send({
      _id: newUser._id
      ,
      login_name: login_name
    });
  } catch (rr) {
    response.status(500).send("Loi server khi dang ki");
  }
});

router.get("/list", async (request, response) => {
  try {
    const users = await User.find({}).select("_id first_name last_name");

    const usersWithCounts = await Promise.all(users.map(async (user) => {
      const userObj = JSON.parse(JSON.stringify(user));
      const photoCount = await Photo.countDocuments({ user_id: user._id });

      const photosWithUserComments = await Photo.find({ "comments.user_id": user._id });
      let commentCount = 0;
      photosWithUserComments.forEach(photo => {
        commentCount += photo.comments.filter(c => c.user_id.toString() === user._id.toString()).length;
      });

      userObj.photoCount = photoCount;
      userObj.commentCount = commentCount;
      return userObj;
    }));

    response.status(200).send(usersWithCounts);
  } catch (err) {
    response.status(500).send(err);
  }
});

router.get("/:id", async (request, response) => {
  const id = request.params.id;
  try {
    const user = await User.findById(id).select(
      "_id first_name last_name location description occupation"
    );
    if (!user) {
      response.status(400).send("User not found");
      return;
    }
    response.status(200).send(user);
  } catch (err) {
    response.status(400).send("Invalid ID");
  }
});

router.get("/comments/:id", async (request, response) => {
  const id = request.params.id;
  try {
    const user = await User.findById(id);
    if (!user) {
      return response.status(400).send("User not found");
    }

    const photos = await Photo.find({ "comments.user_id": id }).select("_id user_id file_name comments");
    let userComments = [];

    photos.forEach(photo => {
      const comments = photo.comments.filter(c => c.user_id.toString() === id.toString());
      comments.forEach(c => {
        userComments.push({
          _id: c._id,
          comment: c.comment,
          date_time: c.date_time,
          photo_id: photo._id,
          photo_user_id: photo.user_id,
          file_name: photo.file_name,
          user: {
            _id: user._id,
            first_name: user.first_name,
            last_name: user.last_name
          }
        });
      });
    });

    response.status(200).send(userComments);
  } catch (err) {
    response.status(400).send("Invalid ID");
  }
});

module.exports = router;
