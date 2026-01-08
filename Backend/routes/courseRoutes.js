import express from "express";
import { checkJwt } from "../middleware/auth.js";
import {
  createCourse,
  getUserCourses,
  getCourseDetails,
  getLessonContent,
  getLessonAudio,
} from "../controllers/courseController.js";

const router = express.Router();
router.use(checkJwt);
router.post("/", createCourse);
router.get("/", getUserCourses);
router.get("/:courseId", getCourseDetails);
router.get("/:courseId/:lessonId", getLessonContent);
router.get("/:courseId/:lessonId/audio", getLessonAudio);

export default router;
