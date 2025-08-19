const { Storage } = require("@google-cloud/storage");
const ffmpegInstaller = require("@ffmpeg-installer/ffmpeg");
const path = require("path");
const { Transcoder } = require("simple-hls");

const customRenditions = [
  {
    width: 640,
    height: 360,
    profile: "main",
    hlsTime: "10",
    bv: "800k",
    maxrate: "856k",
    bufsize: "1200k",
    ba: "96k",
    ts_title: "360p",
    master_title: "360p",
  },
  {
    width: 842,
    height: 480,
    profile: "main",
    hlsTime: "10",
    bv: "1400k",
    maxrate: "1498",
    bufsize: "2100k",
    ba: "128k",
    ts_title: "480p",
    master_title: "480p",
  },
];

/**
 * Triggered from a change to a Cloud Storage bucket.
 *
 * @param {!Object} event Event payload.
 * @param {!Object} context Metadata for the event.
 */
exports.helloGCS = async () => {
  const gcs = new Storage({
    projectId: "re-academy",
    keyFilename: path.join(__dirname, "./re-academy.json"),
  });

  const inputPath =
    "https://storage.googleapis.com/academic-course/raw-videos/BIGBANG%20-%20LOSER%20M-V.mp4";

  const outputPath = "./transcoded-videos/";

  const t = new Transcoder(inputPath, outputPath, {
    renditions: customRenditions,
  });
  try {
    const hlsPath = await t.transcode();
    console.log("Successfully Transcoded Video");
  } catch (e) {
    console.log("Something went wrong");
  }
};
