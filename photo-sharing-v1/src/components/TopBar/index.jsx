import React from "react";
import { AppBar, Toolbar, Typography, FormControlLabel, Checkbox, Button } from "@mui/material";
import { useLocation } from "react-router-dom";
import "./styles.css";
import fetchModel from "../../lib/fetchModelData";
import { useEffect, useState, useRef } from "react";

function TopBar({ advancedFeatures, setAdvancedFeatures, user, setUser }) {
  const location = useLocation();
  const [context, setContext] = useState("");
  const handleLogout = () => {
    fetchModel("/admin/logout", {
      method: "POST"
    }).then(() => {
      setUser(null);
    }).catch(err => {
      console.log(err);
      setUser(null);
    })
  }
  const uploadInputRef = useRef(null);
  const handleUploadButtonClicked = (e) => {
    if (uploadInputRef.current) {
      uploadInputRef.current.click();
    }
  };
  const handlePhotoUpload = (e) => {
    e.preventDefault();
    if (uploadInputRef.current.files.length > 0) {
      const domForm = new FormData();
      domForm.append("photo_upload", uploadInputRef.current.files[0]);
      fetchModel("/photo/new", {
        method: "POST",
        body: domForm,
      }).then(() => {
        uploadInputRef.current.value = "";
        alert("Tai anh len thanh cong");
      }).catch((err) => {
        console.log(err);
      })
    }
  }
  useEffect(() => {
    const userMatch = location.pathname.match(/\/users\/([^/]+)/);
    const photoMatch = location.pathname.match(/\/photos\/([^/]+)/);

    if (userMatch) {
      fetchModel(`/user/${userMatch[1]}`).then((user) => {
        setContext(`${user.first_name} ${user.last_name}`);
      });
    } else if (photoMatch) {
      fetchModel(`/user/${photoMatch[1]}`).then((user) => {
        setContext(`Photos of ${user.first_name} ${user.last_name}`);
      });
    } else {
      setContext("");
    }
  }, [location.pathname]);

  return (
    <AppBar className="topbar-appBar" position="absolute">
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        {user ? (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Typography variant="h6">Hi {user.first_name}</Typography>
            <input
              type="file"
              accept="image/*"
              ref={uploadInputRef}
              onChange={handlePhotoUpload}
              style={{ display: "none" }}
            />
            <Button color="inherit" variant="outlined" onClick={handleUploadButtonClicked}>
              Add Photo
            </Button>
            <Button color="inherit" variant="outlined" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        ) : (
          <Typography variant="h6">Please Login</Typography>
        )}
        <Typography variant="h5" color="inherit">
          Nguyễn Hoàng Nam B23DCCN584
        </Typography>
        <FormControlLabel
          control={
            <Checkbox
              checked={advancedFeatures}
              onChange={(e) => setAdvancedFeatures(e.target.checked)}
              sx={{ color: "white", "&.Mui-checked": { color: "white" } }}
            />
          }
          label={<Typography color="inherit">Enable Advanced Features</Typography>}
        />
        <Typography variant="h6" color="inherit">
          {context}
        </Typography>
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;