const { Storage } = require("@google-cloud/storage");
const ffmpeg = require("fluent-ffmpeg");
const ffmpegInstaller = require("@ffmpeg-installer/ffmpeg");
const path = require("path");
const fs = require("fs");

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

/**
 * Triggered from a change to a Cloud Storage bucket.
 *
 * @param {!Object} event Event payload.
 * @param {!Object} context Metadata for the event.
 */
exports.helloGCS = async () => {
  const bucketName = "academic-course";
  const videoPath = "videos/bigbang.mp4";

  console.log(`here is your information ${bucketName} and ${videoPath}`);
  const outputName = `1080.mp4`;
  const outputFilePath = `output/${outputName}`;
  await new Promise((resolve, reject) => {
    ffmpeg()
      .input(fs.createReadStream(videoPath))
      .outputOptions("-c:v copy") // Change these options to whatever suits your needs
      .outputOptions("-c:a aac")
      .outputOptions("-b:a 160k")
      .outputOptions("-f mp4")
      .outputOptions("-preset fast")
      .outputOptions("-movflags frag_keyframe+empty_moov")
      .output(fs.createWriteStream(outputFilePath))
      .on("start", (cmdLine) => {
        console.log("Started ffmpeg with command:", cmdLine);
      })
      .on("error", (err) => {
        console.error("have error orrurs ", { err });
        reject();
      })
      .on("end", () => {
        console.log(`Transcoding finished for ${outputName}`);
        resolve();
      });
  });
};
