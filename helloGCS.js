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
  console.log({ input });

  const outputs = [
    { resolution: "1920x1080", bitrate: "5000k", name: "video_1080p" },
    { resolution: "1280x720", bitrate: "2500k", name: "video_720p" },
    { resolution: "640x360", bitrate: "1000k", name: "video_360p" },
  ];
  await Promise.all(
    outputs.map(async (output) => {
      const { resolution, bitrate, name } = output;
      const outputName = `${name}.mp4`;
      const outputFilePath = `output/${outputName}`;
      await new Promise((resolve, reject) => {
        ffmpeg(input.createReadStream())
          .output(
            gcs.bucket(bucketName).file(outputFilePath).createWriteStream()
          )
          .videoCodec("libx264")
          .audioCodec("aac")
          .audioBitrate("256k")
          .size(resolution)
          .videoBitrate(bitrate)
          .outputOptions("-preset slow")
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
    })
  );
};
