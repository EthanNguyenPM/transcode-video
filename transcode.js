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
  const inputPath = "videos/bigbang.mp4";
  const outputPath = "output/bigbang";
  const resolutions = ["1920x1080"];
  const bitrates = ["5000k", "2500k", "1000k"];

  const bucketName = "academic-course";

  for (let i = 0; i < resolutions.length; i++) {
    const resolution = resolutions[i];
    for (let j = 0; j < bitrates.length; j++) {
      const bitrate = bitrates[j];

      const outputFilename = `video_${resolution}_${bitrate}.m3u8`;
      const outputFolder = `${outputPath}/${resolution}/${bitrate}`;

      if (!fs.existsSync(outputFolder)) {
        fs.mkdirSync(outputFolder, { recursive: true });
      }

      ffmpeg(inputPath)
        .outputOptions([
          "-profile:v baseline",
          "-level 3.0",
          "-c:v libx264",
          "-preset veryfast",
          "-sc_threshold 0",
          "-g 48",
          "-keyint_min 48",
          "-hls_time 6",
          "-hls_segment_filename",
          `${outputFolder}/segment%03d.ts`,
          // "-hls_base_url",
          // `https://storage.googleapis.com/${bucketName}/${outputFolder}/`,
          "-hls_playlist_type vod",
          "-hls_segment_type fmp4",
          "-hls_fmp4_init_filename",
          `${outputFilename}.init.mp4`,
        ])
        .audioCodec("aac")
        .videoCodec("libx264")
        .size(resolution)
        .videoBitrate(bitrate)
        .on("end", () =>
          console.log(`Finished encoding ${resolution} ${bitrate}`)
        )
        .on("error", (err) =>
          console.log(`Error encoding ${resolution} ${bitrate}: ${err.message}`)
        )
        .save(`${outputFolder}/${outputFilename}`);
    }
  }
};
