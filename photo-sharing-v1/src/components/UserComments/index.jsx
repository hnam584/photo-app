import React, { useEffect, useState } from "react";
import { Typography, Box, Card, CardMedia, CardContent } from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function UserComments() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [comments, setComments] = useState([]);

  useEffect(() => {
    fetchModel(`/user/comments/${userId}`).then((data) => {
      setComments(data);
    });
  }, [userId]);

  if (!comments || comments.length === 0) {
    return (
      <Typography variant="body1" sx={{ p: 2 }}>
        No comments found.
      </Typography>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" gutterBottom>
        User Comments
      </Typography>
      {comments.map((comment) => (
        <Card 
          key={comment._id} 
          sx={{ mb: 3, cursor: "pointer" }}
          onClick={() => navigate(`/photos/${comment.photo_user_id}`)}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <CardMedia
              component="img"
              image={`/images/${comment.file_name}`}
              alt="photo thumbnail"
              sx={{ width: 100, height: 100, objectFit: "cover", m: 1 }}
            />
            <CardContent sx={{ flex: 1 }}>
              <Typography variant="caption" color="text.secondary">
                {new Date(comment.date_time).toLocaleString()}
              </Typography>
              <Typography variant="body1">{comment.comment}</Typography>
            </CardContent>
          </Box>
        </Card>
      ))}
    </Box>
  );
}

export default UserComments;
