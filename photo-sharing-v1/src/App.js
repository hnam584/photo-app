import "./App.css";
import React, { useState } from "react";
import { Grid, Paper } from "@mui/material";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

import LoginRegister from "./components/LoginRegister";
import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";

const App = () => {
  // advancedFeatures: bật/tắt chế độ xem ảnh từng tấm (Extra Credit)
  const [advancedFeatures, setAdvancedFeatures] = useState(false);
  // user: null = chưa đăng nhập, object = đã đăng nhập
  const [user, setUser] = useState(null);

  // Nếu chưa đăng nhập → chỉ hiện trang Login/Register
  if (!user) {
    return <LoginRegister setUser={setUser} />;
  }

  return (
    <Router>
      <div>
        <Grid container spacing={2}>
          {/* TopBar cố định ở đầu trang */}
          <Grid item xs={12}>
            <TopBar
              advancedFeatures={advancedFeatures}
              setAdvancedFeatures={setAdvancedFeatures}
              user={user}
              setUser={setUser}
            />
          </Grid>
          {/* Khoảng trống dưới TopBar */}
          <div className="main-topbar-buffer" />
          {/* Sidebar: danh sách users */}
          <Grid item sm={3}>
            <Paper className="main-grid-item">
              <UserList />
            </Paper>
          </Grid>
          {/* Vùng nội dung chính */}
          <Grid item sm={9}>
            <Paper className="main-grid-item">
              <Routes>
                {/* /users/:userId → trang chi tiết user */}
                <Route path="/users/:userId" element={<UserDetail />} />
                {/* /photos/:userId → trang ảnh của user (truyền prop advancedFeatures) */}
                <Route
                  path="/photos/:userId"
                  element={<UserPhotos advancedFeatures={advancedFeatures} />}
                />
                {/* /users → sidebar list (fallback) */}
                <Route path="/users" element={<UserList />} />
              </Routes>
            </Paper>
          </Grid>
        </Grid>
      </div>
    </Router>
  );
};

export default App;