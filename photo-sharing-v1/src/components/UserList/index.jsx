import React, { useEffect, useState } from "react";
import {
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

/**
 * UserList - Hiển thị danh sách tất cả users trong sidebar.
 *
 * Problem 1: Dùng models.userListModel() (fake data)
 * Problem 2: Dùng fetchModel("/api/user/list") gọi backend
 *
 * Khi click vào tên user → navigate đến /users/:userId (UserDetail)
 */
function UserList() {
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Problem 2: Gọi API lấy danh sách users
    fetchModel("/api/user/list")
      .then((data) => {
        setUsers(data);
      })
      .catch((err) => console.error("Loi lay danh sach user:", err));
  }, []); // [] = chỉ chạy 1 lần khi component mount

  return (
    <List component="nav">
      {users.map((user) => (
        <React.Fragment key={user._id}>
          <ListItem disablePadding>
            {/* Click → chuyển đến trang chi tiết user */}
            <ListItemButton onClick={() => navigate(`/users/${user._id}`)}>
              <ListItemText
                primary={`${user.first_name} ${user.last_name}`}
              />
            </ListItemButton>
          </ListItem>
          <Divider />
        </React.Fragment>
      ))}
    </List>
  );
}

export default UserList;
