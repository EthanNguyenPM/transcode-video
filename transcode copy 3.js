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
  const gcs = new Storage({
    projectId: "re-academy",
    keyFilename: path.join(__dirname, "./re-academy.json"),
  });

  const outputPath = "output/bigbang";

  const bucketName = "academic-course";
  const resolutions = ["1920x1080"];
  // const bitrates = ["5000k", "2500k", "1000k"];
  const bitrates = ["1000k"];

  for (let i = 0; i < resolutions.length; i++) {
    const resolution = resolutions[i];
    for (let j = 0; j < bitrates.length; j++) {
      const bitrate = bitrates[j];

      const outputFilename = `master.m3u8`;
      const outputFolder = `${outputPath}/${resolution}/${bitrate}`;
      if (!fs.existsSync(outputFolder)) {
        fs.mkdirSync(outputFolder, { recursive: true });
      }

      ffmpeg(
        "https://storage.googleapis.com/academic-course/raw-videos/BIGBANG%20-%20LOSER%20M-V.mp4"
      )
        .outputOptions([
          "-profile:v baseline",
          "-level 3.0",
          "-preset fast",
          "-sc_threshold 0",
          "-g 48",
          "-keyint_min 48",
          "-master_pl_name ../playlist.m3u8",
          "-hls_segment_type fmp4",
          "-hls_time 10",
          "-hls_playlist_type vod",
          "-hls_list_size 0",
          "-hls_flags delete_segments",
          "-hls_segment_filename",
          `${outputFolder}/segment%03d.ts`,
          // `-hls_segment_filename ./public/output/${bitrate}/segment%03d.ts`,
          "-hls_base_url",
          `https://storage.googleapis.com/${bucketName}/bigbang/${resolution}/${bitrate}/`,
          "-hls_fmp4_init_filename",
          `${outputFilename}.init.mp4`,
        ])
        .audioCodec("aac")
        .videoCodec("libx264")
        .size(resolution)
        .videoBitrate(bitrate)
        .on("progress", function (progress) {
          console.log("Processing: " + progress.percent + "% done");
          console.log(progress);
          /*percent = progress.percent;
            res.write('<h1>' + percent + '</h1>');*/
        })
        .on("end", () => {
          console.log(`Finished encoding`);
          // resolve();
        })
        .on("error", (err) => {
          console.log(`Error encoding, ${err.message}`);
          // reject();
        })
        .save(`${outputFolder}/${outputFilename}`);
    }
  }
};
