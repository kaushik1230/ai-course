import Course from "../models/Course.js";
import Module from "../models/Module.js";
import {
  generateCourseModules,
  generateLessonContent,
} from "../services/aiService.js";
import { generateLessonAudio } from "../services/audioService.js";
import { fetchVideoIds } from "../services/youtubeServices.js";

export const createCourse = async (req, res) => {
  try {
    const { topic, description, moduleCount } = req.body;
    const auth0Id = req.auth.payload.sub;

    const newCourse = new Course({
      creator: auth0Id,
      title: topic,
      description: description || `A course about ${topic}`,
      modules: [],
    });

    const savedCourse = await newCourse.save();

    const aiData = await generateCourseModules(topic, description, moduleCount);

    const modulesFromAI = Array.isArray(aiData?.modules) ? aiData.modules : [];
    const sanitizedModules =
      modulesFromAI.length > 0
        ? modulesFromAI
        : [
            {
              title: `${topic} Overview`,
              description: description || `Introduction to ${topic}`,
              lessons: [
                {
                  title: `${topic} Basics`,
                },
              ],
            },
          ];

    const moduleDocs = await Promise.all(
      sanitizedModules.map(async (mod, idx) => {
        const rawLessons = Array.isArray(mod.lessons) ? mod.lessons : [];
        const lessonArray =
          rawLessons.length > 0
            ? rawLessons
            : [
                {
                  title: `${topic} Lesson 1`,
                },
              ];

        const newModule = new Module({
          title: mod.title || `Module ${idx + 1}`,
          description:
            mod.description || `Module ${idx + 1} of the ${topic} course`,
          course: savedCourse._id,
          lessons: lessonArray.map((l, lIdx) => ({
            title: l?.title || `Lesson ${lIdx + 1}`,
            content: [],
            isEnriched: false,
          })),
        });

        return await newModule.save();
      })
    );

    savedCourse.modules = moduleDocs.map((m) => m._id);
    await savedCourse.save();

    res.status(201).json(savedCourse);
  } catch (error) {
    console.error("Create Course Error:", error);
    res.status(500).json({ error: "Failed to create course" });
  }
};

export const getUserCourses = async (req, res) => {
  try {
    const auth0Id = req.auth.payload.sub;
    const courses = await Course.find({ creator: auth0Id })
      .select("title description createdAt")
      .sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
};

export const getCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.params;
    const auth0Id = req.auth.payload.sub;

    const course = await Course.findOne({ _id: courseId, creator: auth0Id });
    if (!course) return res.status(404).json({ error: "Course not found" });

    await course.populate({
      path: "modules",
      model: "Module",
      select: "title description lessons",
    });

    res.json(course);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch details" });
  }
};

export const getLessonContent = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;

    const module = await Module.findOne({ "lessons._id": lessonId });
    if (!module) return res.status(404).json({ error: "Lesson not found" });

    const lesson = module.lessons.id(lessonId);

    if (lesson.isEnriched) {
      return res.json({
        content: lesson.content,
        videoIds: lesson.videoIds || [],
      });
    }

    console.log(`Generating content & videos for: ${lesson.title}`);
    const course = await Course.findById(module.course);

    let generatedContent = [];
    let videoIds = [];

    try {
      [generatedContent, videoIds] = await Promise.all([
        generateLessonContent(course.title, lesson.title),
        fetchVideoIds(`${course.title} ${lesson.title} tutorial`),
      ]);
    } catch (innerError) {
      console.error("Error generating lesson content:", innerError);
      generatedContent = [
        {
          type: "text",
          contents: `Content for "${lesson.title}" is being generated. Please refresh the page in a moment.`,
        },
      ];
      videoIds = [];
    }

    if (generatedContent && generatedContent.length > 0) {
      lesson.content = generatedContent;
      lesson.videoIds = videoIds;
      lesson.isEnriched = true;
      await module.save();
    }

    res.json({
      content: generatedContent || [],
      videoIds: videoIds || [],
    });
  } catch (error) {
    console.error("Lesson Error:", error);
    res.json({
      content: [
        {
          type: "text",
          contents:
            "Unable to load content at this time. Please try again later.",
        },
      ],
      videoIds: [],
    });
  }
};

export const getLessonAudio = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const module = await Module.findOne({ "lessons._id": lessonId });
    if (!module) return res.status(404).json({ error: "Lesson not found" });

    const lesson = module.lessons.id(lessonId);
    if (!lesson.content || lesson.content.length === 0) {
      return res
        .status(400)
        .json({ error: "Content is empty. Generate lesson first." });
    }

    console.log(`Generating Audio (No-Save) for: ${lesson.title}`);
    const audioData = await generateLessonAudio(lesson.content);
    res.json(audioData);
  } catch (error) {
    console.error("Audio Error:", error);
    res.status(500).json({ error: "Audio generation failed" });
  }
};
