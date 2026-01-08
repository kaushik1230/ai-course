import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const BASE_URL = "https://www.googleapis.com/youtube/v3/search";

export const fetchVideoIds = async (query, maxResults = 2) => {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        key: YOUTUBE_API_KEY,
        q: query,
        part: "snippet",
        type: "video",
        maxResults: maxResults,
        relevanceLanguage: "en",
        videoEmbeddable: "true",
      },
    });

    if (response.data.items) {
      return response.data.items.map((item) => item.id.videoId);
    }
    return [];
  } catch (error) {
    console.error(
      "YouTube Fetch Error:",
      error.response?.data || error.message
    );
    return [];
  }
};
