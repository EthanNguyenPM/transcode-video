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

  const resolutions = ["1920x1080"];
  const bitrates = ["5000k", "2500k", "1000k"];
  const bucketName = "academic-course";

  ffmpeg()
    .addInput(
      "https://storage.googleapis.com/academic-course/raw-videos/BIGBANG%20-%20LOSER%20M-V.mp4"
    )
    .addInput(
      "https://storage.googleapis.com/academic-course/raw-videos/BIGBANG%20-%20LOSER%20M-V.mp4"
    )
    .outputOptions([
      "-map 0:v",
      "-map 0:a",
      "-s:v:0 1920x1080",
      "-c:v:0 libx264",
      "-b:v:0 1000k",
      "-c:a:0 aac",
      "-master_pl_name playlist.m3u8",
      "-f hls",
      "-max_muxing_queue_size 1024",
      "-hls_time 10",
      "-hls_playlist_type vod",
      "-hls_list_size 0",
      "-hls_segment_filename",
      `./public/output/360p/segment%03d.ts`,
      "-hls_base_url",
      `https://storage.googleapis.com/${bucketName}/output/360p/`,
    ])
    .output(`./public/output/360p/master.m3u8`)
    .outputOptions([
      "-map 1:v",
      "-map 1:a",
      "-s:v:1 1920x1080",
      "-c:v:1 libx264",
      "-b:v:1 2500k",
      "-c:a:1 aac",
      "-master_pl_name playlist.m3u8",
      "-f hls",
      "-max_muxing_queue_size 1024",
      "-hls_time 10",
      "-hls_playlist_type vod",
      "-hls_list_size 0",
      "-hls_segment_filename",
      `./public/output/720p/segment%03d.ts`,
      "-hls_base_url",
      `https://storage.googleapis.com/${bucketName}/output/360p/`,
    ])
    .output(`./public/output/720p/master.m3u8`)
    .on("progress", function (progress) {
      console.log("Processing: " + progress.percent + "% done");
      console.log(progress);
      /*percent = progress.percent;
            res.write('<h1>' + percent + '</h1>');*/
    })
    .on("end", () => {
      console.log(`Finished encoding`);
    })
    .on("error", (err) => console.log(`Error encoding, ${err.message} `))
    .run();
};
