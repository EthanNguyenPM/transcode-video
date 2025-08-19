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
exports.helloGCS = async () => {
  try {
    const gcs = new Storage({
      projectId: "re-academy",
      keyFilename: path.join(__dirname, "./re-academy.json"),
    });

    const bucketName = "academic-course";

    const outputName = `1080.mp4`;
    const outputFilePath = `output/${outputName}`;
    const command = ffmpeg();

    // Set desired output bitrates and resolutions, and enable HTTP live streaming
    const formats = [
      { bitrate: "1000k", size: "640x360" },
      { bitrate: "2000k", size: "1280x720" },
      { bitrate: "4000k", size: "1920x1080" },
    ];
    await new Promise((resolve, reject) => {
      command
        .input(
          "https://storage.googleapis.com/academic-course/raw-videos/BIGBANG%20-%20LOSER%20M-V.mp4"
        )
        .format("hls")
        .outputOptions("-movflags frag_keyframe+empty_moov")
        .outputOptions("-master_pl_name", "master.m3u8")
        .outputOptions("-hls_time", "10")
        .outputOptions("-hls_list_size", "0")
        .outputOptions("-hls_segment_filename", "output%v/prog_index.m3u8")
        .outputOptions("-hls_segment_type", "fmp4")
        .outputOptions("-hls_fmp4_init_filename", "output%v/init.mp4")
        .outputOptions(
          "-hls_base_url",
          `https://storage.googleapis.com/${bucketName}/`
        ) // Update with your bucket name
        .outputOptions("-hls_segment_filename", "output%v/prog_index.m3u8")
        .outputOptions("-preset", "slow");
      formats.forEach(({ bitrate, size }) => {
        const outputName = `output_${bitrate}_${size}.m3u8`;
        command.addOutput(outputName).videoBitrate(bitrate).size(size);
      });

      // Start transcoding and upload transcoded videos to Google Storage
      command
        .on("end", () => {
          console.log("Transcoding finished");
          formats.forEach(({ bitrate, size }) => {
            const outputName = `output_${bitrate}_${size}.m3u8`;
            const outputFile = gcs.bucket(bucketName).file(outputName);
            outputFile.save();
          });
          resolve();
        })
        .on("error", (err) => {
          console.error("have error orrurs ", { err });
          reject();
        });
      command.run();
    });
  } catch (error) {
    console.log(error);
  }
};
