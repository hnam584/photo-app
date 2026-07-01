import React, { useState } from "react";
import { Typography, Box, TextField, Button, Paper } from "@mui/material";
import fetchModel from "../../lib/fetchModelData";

function LoginRegister({ setUser }) {
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [regLoginName, setRegLoginName] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPasswordConfirm, setRegPasswordConfirm] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [occupation, setOccupation] = useState("");
  
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");

  const handleLogin = () => {
    fetchModel("/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login_name: loginName, password: loginPassword }),
    }).then((userObj) => {
        setUser(userObj);
    }).catch(() => {
        setLoginError("Tên đăng nhập hoặc mật khẩu không đúng!");
    });
  };

  const handleRegister = () => {
    setRegError(""); setRegSuccess("");

    if (regPassword !== regPasswordConfirm) {
      setRegError("Hai mật khẩu không khớp nhau!");
      return;
    }

    fetchModel("/user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        login_name: regLoginName,
        password: regPassword,
        first_name: firstName,
        last_name: lastName,
        location: location,
        description: description,
        occupation: occupation
      }),
    }).then(() => {
        setRegSuccess("Đăng ký thành công! Giờ bạn có thể Đăng nhập ở cột bên trái.");
        setRegLoginName(""); setRegPassword(""); setRegPasswordConfirm("");
        setFirstName(""); setLastName(""); setLocation(""); setDescription(""); setOccupation("");
    }).catch((err) => {
        setRegError("Lỗi: Tên đăng nhập đã tồn tại hoặc thiếu thông tin!");
    });
  };

  return (
    <Box sx={{ display: "flex", justifyContent: "center", gap: 5, mt: 8 }}>

      <Paper sx={{ padding: 4, width: 350 }}>
        <Typography variant="h5" gutterBottom>Đăng Nhập</Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField label="Tên đăng nhập" value={loginName} onChange={(e) => setLoginName(e.target.value)} />
          <TextField label="Mật khẩu" type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
          {loginError && <Typography color="error">{loginError}</Typography>}
          <Button variant="contained" onClick={handleLogin}>Login</Button>
        </Box>
      </Paper>

      <Paper sx={{ padding: 4, width: 400 }}>
        <Typography variant="h5" gutterBottom>Đăng Ký Tài Khoản</Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField label="Tên đăng nhập *" value={regLoginName} onChange={(e) => setRegLoginName(e.target.value)} />
          <TextField label="Họ (First Name) *" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          <TextField label="Tên (Last Name) *" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          <TextField label="Mật khẩu *" type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} />
          <TextField label="Nhập lại Mật khẩu *" type="password" value={regPasswordConfirm} onChange={(e) => setRegPasswordConfirm(e.target.value)} />
          <TextField label="Địa điểm" value={location} onChange={(e) => setLocation(e.target.value)} />
          <TextField label="Mô tả" value={description} onChange={(e) => setDescription(e.target.value)} />
          <TextField label="Nghề nghiệp" value={occupation} onChange={(e) => setOccupation(e.target.value)} />
          
          {regError && <Typography color="error">{regError}</Typography>}
          {regSuccess && <Typography color="success.main" sx={{ fontWeight: 'bold' }}>{regSuccess}</Typography>}
          
          <Button variant="contained" color="secondary" onClick={handleRegister}>Register Me</Button>
        </Box>
      </Paper>

    </Box>
  );
}

export default LoginRegister;
