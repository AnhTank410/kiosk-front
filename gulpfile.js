const gulp = require('gulp');
const vinylZip = require("gulp-vinyl-zip");
const fs = require('fs');

gulp.task("extract-zip", (done) => {
    if (!fs.existsSync("./node_modules/@onehealth")) {
        console.log('@onehealth không tồn tại, tiến hành giải nén.');
        return vinylZip
            .src("@onehealth.zip") // Đường dẫn tới file ZIP
            .pipe(gulp.dest("./node_modules")); // Thư mục đích
    } else {
        console.log('@onehealth đã tồn tại, bỏ qua giải nén.');
        done();
    }
});

gulp.task("default", gulp.series("extract-zip"));
