const express = require("express");
const app = express();
const cors = require("cors");
const path = require("path");
const session = require("express-session");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
// const CommentRouter = require("./routes/CommentRouter");
const AdminRouter = require("./routes/AdminRouter");

dbConnect();

app.set("trust proxy", 1);
const allowedOrigins = [
  "http://localhost:3000",
  "https://rhpoz.csb.app",
];
app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));
app.use(express.json());
const isProduction = process.env.NODE_ENV === "production";
app.use(session({
  secret: "secretKey",
  resave: false,
  saveUninitialized: false,
  cookie: {
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction,
  }
}));
app.use("/images", express.static(path.join(__dirname, "images")));
app.use("/api/admin", AdminRouter);
app.use((request, response, next) => {
  if (request.path === "/api/admin/login" || request.path === "/api/admin/logout" || (request.path === "/api/user" && request.method === "POST")) {
    next();
    return;
  }
  if (!request.session.user) {
    response.status(401).send("Unauthorized");
    return;
  }
  next();
});
app.use("/api/user", UserRouter);
app.use("/api/photo", PhotoRouter);

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

app.listen(8081, () => {
  console.log("server listening on port 8081");
});
