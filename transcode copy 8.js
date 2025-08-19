const { Storage } = require("@google-cloud/storage");
const ffmpeg = require("fluent-ffmpeg");
const ffmpegInstaller = require("@ffmpeg-installer/ffmpeg");
const path = require("path");

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

/**
 * Triggered from a change to a Cloud Storage bucket.
 *
 * @param {!Object} event Event payload.
 * @param {!Object} context Metadata for the event.
 */
exports.helloGCS = async (event, context) => {
  const gcs = new Storage({
    projectId: "re-academy",
    keyFilename: path.join(__dirname, "key.json"),
  });
  const bucketName = "academic-course";

  const outputDirectory = "transcode7/output";
  const outputPath = path.join(outputDirectory, "output.m3u8");

  const presets = [
    { bitrate: 128, resolution: "480x270" },
    { bitrate: 256, resolution: "640x360" },
    { bitrate: 512, resolution: "960x540" },
    { bitrate: 1024, resolution: "1280x720" },
  ];

  const preset = presets[i];
  const outputFileName = `output.m3u8`;

  ffmpeg(
    "https://storage.googleapis.com/academic-course/raw-videos/BIGBANG%20-%20LOSER%20M-V.mp4"
  )
    .outputOptions([
      `-profile:v baseline`,
      `-s 1280x720`,
      `-b:v 1024k`,
      `-hls_time 10`,
      `-hls_list_size 0`,
      `-hls_segment_filename ${path.join(outputDirectory, `output%d.ts`)}`,
    ])
    .output(path.join(outputDirectory, outputFileName))
    .on("progress", function (progress) {
      console.log("Processing: " + progress.percent + "% done");
      console.log(progress);
      /*percent = progress.percent;
            res.write('<h1>' + percent + '</h1>');*/
    })
    .on("error", (err) => {
      console.log(`Error encoding, ${err.message}`);
    })
    .on("end", () => {
      console.log("Finished encoding");
    })
    .run();
};
