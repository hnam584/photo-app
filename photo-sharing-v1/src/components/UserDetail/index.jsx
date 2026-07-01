import React, { useEffect, useState } from "react";
import { Typography, Button, Box, Divider } from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

/**
 * UserDetail - Hiển thị thông tin chi tiết của 1 user.
 *
 * Problem 1: Dùng models.userModel(userId) (fake data)
 * Problem 2: Dùng fetchModel("/api/user/:id") gọi backend
 *
 * Hiển thị: tên, location, occupation, description
 * Có nút "Xem ảnh" → navigate đến /photos/:userId (UserPhotos)
 */
function UserDetail() {
  // useParams() lấy :userId từ URL path "/users/:userId"
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Mỗi khi userId thay đổi (click user khác), fetch lại data
    fetchModel(`/api/user/${userId}`)
      .then((data) => {
        setUser(data);
      })
      .catch((err) => console.error("Loi lay thong tin user:", err));
  }, [userId]); // [userId] = chạy lại khi userId thay đổi

  // Hiển thị loading khi chưa có data
  if (!user) {
    return <Typography variant="body1">Đang tải...</Typography>;
  }

  return (
    <Box sx={{ p: 2 }}>
      {/* Tên đầy đủ */}
      <Typography variant="h5" gutterBottom>
        {user.first_name} {user.last_name}
      </Typography>

      <Divider sx={{ mb: 2 }} />

      {/* Thông tin chi tiết */}
      <Typography variant="body1" gutterBottom>
        <strong>Location:</strong> {user.location}
      </Typography>
      <Typography variant="body1" gutterBottom>
        <strong>Occupation:</strong> {user.occupation}
      </Typography>
      <Typography variant="body1" sx={{ mt: 1 }}>
        <strong>About:</strong> {user.description}
      </Typography>

      {/* Nút xem ảnh → chuyển sang UserPhotos */}
      <Button
        variant="contained"
        sx={{ mt: 3 }}
        onClick={() => navigate(`/photos/${user._id}`)}
      >
        View Photos
      </Button>
    </Box>
  );
}

export default UserDetail;
