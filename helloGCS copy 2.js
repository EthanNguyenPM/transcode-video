const { Storage } = require("@google-cloud/storage");
const ffmpeg = require("fluent-ffmpeg");
const path = require("path");

/**
 * Triggered from a change to a Cloud Storage bucket.
 *
 * @param {!Object} event Event payload.
 * @param {!Object} context Metadata for the event.
 */
exports.helloGCS = async (event, context) => {
  const gcs = new Storage({
    projectId: "re-academy",
    keyFilename: path.join(__dirname, "./re-academy.json"),
  });
  if (!event.name.includes("raw-videos")) {
    return;
  }
  const bucketName = event?.bucket;
  const videoPath = event?.name;

  const input = gcs.bucket(bucketName).file(videoPath);

  const outputName = `1080.mp4`;
  const outputFilePath = `output/${outputName}`;
  await new Promise((resolve, reject) => {
    ffmpeg(input.createReadStream())
      .output(gcs.bucket(bucketName).file(outputFilePath).createWriteStream())
      .videoCodec("libx264")
      .audioCodec("aac")
      .audioBitrate("256k")
      .size("1920x1080")
      .videoBitrate("5000k")
      .on("error", (err) => {
        console.error("have error orrurs ", { err });
        reject();
      })
      .on("end", () => {
        console.log(`Transcoding finished for ${outputName}`);
        resolve();
      })
      .run();
  });
};
