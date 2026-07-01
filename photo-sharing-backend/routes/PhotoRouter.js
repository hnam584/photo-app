
const multer = require("multer");
const path = require("path"); 
const express = require("express");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../images"));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({storage: storage});

router.post("/new", upload.single("photo_upload"), async (request, response) => {
  if (!request.session.user) {
    return response.status(401).send("Ban phai dang nhap de upload anh");
  }
  if (!request.file) {
    return response.status(400).send("Khong co anh nao duoc tai len");
  }
  try {
    await Photo.create({
      file_name: request.file.filename,
      date_time: new Date(),
      user_id: request.session.user._id,
      comments: [],
    });
    response.status(200).json({ message: "Upload thanh cong" });
  }
  catch(err) {
    response.status(500).send("Loi sever khi upload");
  }
})


router.post("/", async (request, response) => { });

router.get("/photosOfUser/:id", async (request, response) => {
  const id = request.params.id;
  try {
    const photos = await Photo.find({ user_id: id }).select(
      "_id user_id comments file_name date_time"
    );

    if (!photos || photos.length === 0) {
      response.status(200).json([]);
      return;
    }

    const photosWithComments = await Promise.all(
      photos.map(async (photo) => {
        const photoObj = JSON.parse(JSON.stringify(photo));

        const detailedComments = await Promise.all(
          photoObj.comments.map(async (comment) => {
            const commentAuthor = await User.findById(comment.user_id).select(
              "_id first_name last_name"
            );
            return {
              _id: comment._id,
              comment: comment.comment,
              date_time: comment.date_time,
              user: commentAuthor,
            };
          })
        );

        photoObj.comments = detailedComments;
        return photoObj;
      })
    );

    response.status(200).send(photosWithComments);
  } catch (err) {
    response.status(400).send("Invalid ID");
  }
});

router.post("/commentsOfPhoto/:photo_id", async (request, response) => {
  if (!request.session.user) {
    return response.status(401).send("Ban phai dang nhap de binh luan");
  }
  const commentText = request.body.comment;
  if (!commentText || commentText.trim() === "") {
    return response.status(400).send("Comment khong duoc de trong");
  }
  try {
    const photo = await Photo.findById(request.params.photo_id);
    if (!photo) {
      return response.status(400).send("Khong tim thay anh");
    }
    const newComment = {
      comment: commentText,
      date_time: new Date(),
      user_id: request.session.user._id,
    };
    photo.comments.push(newComment);
    await photo.save();
    response.status(200).json({ message: "Comment added successfully" });
  } catch (err) {
    response.status(500).send("Internal Sever Error");
  }
});

module.exports = router;
