import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import courseRoutes from "./routes/courses.routes.js";
import lessonRoutes from "./routes/lessons.routes.js";
import enrollmentRoutes from "./routes/enrollments.routes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/enrollments", enrollmentRoutes);

app.get("/", (req, res) => res.json({ message: "Course Platform API running" }));

export default app;
