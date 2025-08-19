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
  try {
    const gcs = new Storage({
      projectId: "re-academy",
      keyFilename: path.join(__dirname, "./re-academy.json"),
    });

    const bucketName = "academic-course";
    const input = gcs

      .bucket(bucketName)
      .file("raw-videos/BIGBANG - LOSER M-V.mp4");
    const outputPath = "output4";
    await new Promise((resolve, reject) => {
      const ffmpegCommand = ffmpeg();
      ffmpegCommand
        .input(
          "https://storage.googleapis.com/academic-course/raw-videos/BIGBANG%20-%20LOSER%20M-V.mp4"
        )
        .outputOptions("-movflags frag_keyframe+empty_moov")
        .videoBitrate("1000k")
        .size("640x360")
        .toFormat("mp4")
        .on("end", () => {
          console.log("Transcoding finished!");
          resolve();
        })
        .on("error", (err) => {
          console.log("An error occurred: " + err.message);
          reject();
        })
        // .output(`${outputPath}/BIGBANG - LOSER M-V.mp4`)
        .pipe(
          gcs
            .bucket(bucketName)
            .file(outputPath + "/BIGBANG - LOSER M-V.mp4")
            .createWriteStream()
        );
      // .run();
    });
    // gcs
    //   .bucket(bucketName)
    //   .upload(
    //     `${outputPath}/BIGBANG - LOSER M-V.mp4`,
    //     "transcoded-videos/hello.mp4"
    //   );
  } catch (error) {
    console.log(error);
  }
};
