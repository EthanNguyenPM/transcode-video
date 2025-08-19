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
  const outputDirectory = "transcode7/output";
  const outputPath = path.join(outputDirectory, "output.m3u8");
  console.log(`Output path: ${outputPath}`);

  const presets = [
    { bitrate: 128, resolution: "480x270" },
    { bitrate: 256, resolution: "640x360" },
    { bitrate: 512, resolution: "960x540" },
    { bitrate: 1024, resolution: "1280x720" },
  ];

  await new Promise((resolve, reject) => {
    for (let i = 0; i < presets.length; i++) {
      const preset = presets[i];
      const outputFileName = `output-${preset.bitrate}.m3u8`;

      ffmpeg(
        "https://storage.googleapis.com/academic-course/raw-videos/BIGBANG%20-%20LOSER%20M-V.mp4"
      )
        .outputOptions([
          `-profile:v baseline`,
          `-s ${preset.resolution}`,
          `-b:v ${preset.bitrate}k`,
          `-hls_time 10`,
          `-hls_list_size 0`,
          `-hls_segment_filename ${path.join(
            outputDirectory,
            `output-${preset.bitrate}_%d.ts`
          )}`,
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
          reject();
        })
        .on("end", () => {
          console.log("Finished encoding");
          resolve();
        })
        .run();
    }

    console.log(`HLS files generated successfully!`);
  });
};
