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

  const bucketName = "academic-course";

  ffmpeg(
    "https://storage.googleapis.com/academic-course/raw-videos/BIGBANG%20-%20LOSER%20M-V.mp4"
  )
    .outputOptions([
      "-map 0:v",
      "-map 0:a",
      "-map 0:v",
      "-map 0:a",
      "-map 0:v",
      "-map 0:a",
      "-map 0:v",
      "-map 0:a",
      "-map 0:v",
      "-map 0:a",
      "-s:v:0 480x270",
      "-c:v:0 libx264",
      "-b:v:0 128k",
      "-c:a:0 aac",
      "-s:v:1 640x360",
      "-c:v:1 libx264",
      "-b:v:1 256k",
      "-c:a:1 aac",
      "-s:v:2 960x540",
      "-c:v:2 libx264",
      "-b:v:2 512k",
      "-c:a:2 aac",
      "-s:v:3 1280x720",
      "-c:v:3 libx264",
      "-b:v:3 1024",
      "-c:a:3 aac",
      "-s:v:4 1920x1080",
      "-c:v:4 libx264",
      "-b:v:4 2500k",
      "-c:a:4 aac",
      "-master_pl_name playlist.m3u8",
      "-f hls",
      "-movflags frag_keyframe+empty_moov",
      "-var_stream_map",
      "v:0,a:0 v:1,a:1 v:2,a:2 v:3,a:3 v:4,a:4",
      "-max_muxing_queue_size 1024",
      "-hls_time 10",
      "-hls_playlist_type vod",
      "-hls_list_size 0",
      "-hls_segment_filename ./public/output/v%v/segment%03d.ts",
      // "-hls_base_url",
      // `https://storage.googleapis.com/${bucketName}/output/v0/`,
    ])
    .output(
      gcs.bucket(bucketName).file("output3/v%v/master.m3u8").createWriteStream()
    )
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
