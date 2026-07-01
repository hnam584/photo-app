import React, { useEffect, useState } from "react";
import {
  Typography,
  Box,
  Card,
  CardMedia,
  CardContent,
  Divider,
  Button,
  TextField,
} from "@mui/material";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

/**
 * UserPhotos - Hiển thị tất cả ảnh của 1 user.
 *
 * Problem 1: Dùng models.photoOfUserModel(userId) (fake data)
 * Problem 2: Dùng fetchModel("/api/photo/photosOfUser/:id")
 *
 * Mỗi ảnh hiển thị:
 * - Bức ảnh
 * - Ngày tạo (định dạng thân thiện)
 * - Danh sách comments (tên người comment có thể click → UserDetail)
 *
 * Extra Credit: advancedFeatures=true → stepper 1 ảnh tại 1 thời điểm
 */
function UserPhotos({ advancedFeatures }) {
  const { userId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [photos, setPhotos] = useState([]);
  // currentIndex: chỉ số ảnh hiện tại (dùng cho Advanced Features stepper)
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchModel(`/api/photo/photosOfUser/${userId}`)
      .then((data) => {
        setPhotos(data);
        // Đọc ?photo=N từ URL để hỗ trợ deep linking (Extra Credit)
        const params = new URLSearchParams(location.search);
        const photoIndex = parseInt(params.get("photo"), 10);
        if (!isNaN(photoIndex) && photoIndex >= 0 && photoIndex < data.length) {
          setCurrentIndex(photoIndex);
        } else {
          setCurrentIndex(0);
        }
      })
      .catch((err) => console.error("Loi lay anh:", err));
  }, [userId, location.search]);

  if (!photos || photos.length === 0) {
    return (
      <Typography variant="body1" sx={{ p: 2 }}>
        Người dùng này chưa có ảnh nào.
      </Typography>
    );
  }

  /**
   * renderPhoto - Render 1 bức ảnh kèm comments.
   * Tách thành hàm riêng để dùng cho cả chế độ bình thường lẫn stepper.
   */
  const renderPhoto = (photo) => (
    <Card key={photo._id} sx={{ mb: 3 }}>
      {/* Ảnh */}
      <CardMedia
        component="img"
        image={`/images/${photo.file_name}`}
        alt={`Photo by user ${userId}`}
        sx={{ maxHeight: 500, objectFit: "contain" }}
      />

      <CardContent>
        {/* Ngày tạo ảnh - định dạng thân thiện */}
        <Typography variant="caption" color="text.secondary">
          {new Date(photo.date_time).toLocaleString("vi-VN")}
        </Typography>

        {/* Danh sách comments */}
        {photo.comments && photo.comments.length > 0 && (
          <Box sx={{ mt: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Comments ({photo.comments.length}):
            </Typography>
            {photo.comments.map((comment) => (
              <Box key={comment._id} sx={{ mb: 1, pl: 1 }}>
                <Divider sx={{ mb: 1 }} />
                {/* Tên người comment - click để xem UserDetail */}
                <Typography
                  variant="body2"
                  component="span"
                  sx={{
                    fontWeight: "bold",
                    cursor: "pointer",
                    color: "primary.main",
                    "&:hover": { textDecoration: "underline" },
                  }}
                  onClick={() => navigate(`/users/${comment.user._id}`)}
                >
                  {comment.user.first_name} {comment.user.last_name}
                </Typography>
                {/* Ngày comment */}
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ ml: 1 }}
                >
                  {new Date(comment.date_time).toLocaleString("vi-VN")}
                </Typography>
                {/* Nội dung comment */}
                <Typography variant="body2">{comment.comment}</Typography>
              </Box>
            ))}
          </Box>
        )}

        {/* Form thêm comment mới */}
        <AddComment
          photo_id={photo._id}
          onSuccess={() => {
            // Reload ảnh sau khi thêm comment thành công
            fetchModel(`/api/photo/photosOfUser/${userId}`)
              .then((data) => setPhotos(data))
              .catch((err) => console.error(err));
          }}
        />
      </CardContent>
    </Card>
  );

  // ─── EXTRA CREDIT: Advanced Features - Stepper ─────────────────────────────
  if (advancedFeatures) {
    return (
      <Box sx={{ p: 2 }}>
        {/* Điều hướng ảnh: Previous / số trang / Next */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Button
            variant="contained"
            onClick={() => {
              const newIndex = currentIndex - 1;
              setCurrentIndex(newIndex);
              // Cập nhật URL để hỗ trợ deep linking & bookmark
              navigate(`/photos/${userId}?photo=${newIndex}`);
            }}
            disabled={currentIndex === 0} // Disable khi đang ở ảnh đầu tiên
          >
            ← Previous
          </Button>

          <Typography variant="body2">
            Ảnh {currentIndex + 1} / {photos.length}
          </Typography>

          <Button
            variant="contained"
            onClick={() => {
              const newIndex = currentIndex + 1;
              setCurrentIndex(newIndex);
              navigate(`/photos/${userId}?photo=${newIndex}`);
            }}
            disabled={currentIndex === photos.length - 1} // Disable khi ảnh cuối
          >
            Next →
          </Button>
        </Box>

        {/* Chỉ hiện 1 ảnh */}
        {renderPhoto(photos[currentIndex])}
      </Box>
    );
  }

  // ─── NORMAL MODE: Hiện tất cả ảnh ─────────────────────────────────────────
  return (
    <Box sx={{ p: 2 }}>
      {photos.map((photo) => renderPhoto(photo))}
    </Box>
  );
}

/**
 * AddComment - Form thêm bình luận cho một ảnh.
 * Tách component riêng để code gọn và dễ tái sử dụng.
 */
function AddComment({ photo_id, onSuccess }) {
  const [text, setText] = useState("");

  const handleSubmit = () => {
    if (!text.trim()) return; // Không gửi nếu text rỗng
    fetchModel(`/api/photo/commentsOfPhoto/${photo_id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ comment: text }),
    })
      .then(() => {
        setText(""); // Xoá ô nhập sau khi gửi
        onSuccess(); // Reload ảnh
      })
      .catch((err) => console.error("Loi them comment:", err));
  };

  return (
    <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
      <TextField
        size="small"
        fullWidth
        label="Thêm bình luận..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        // Nhấn Enter để gửi
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSubmit();
        }}
      />
      <Button variant="contained" onClick={handleSubmit}>
        Gửi
      </Button>
    </Box>
  );
}

export default UserPhotos;
