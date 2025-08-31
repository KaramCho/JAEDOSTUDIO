const gulp = require("gulp");
const sass = require("gulp-sass")(require("sass"));
const browserSync = require("browser-sync").create();
const path = require("path");

// SCSS 소스 경로
const scssSrc = ["styles/**/*.scss"];
const outputDir = "assets";

// 컴파일 함수
const compileSass = (src = scssSrc) => {
    return gulp
        .src(src)
        .pipe(sass().on("error", sass.logError))
        .pipe(gulp.dest(outputDir))
        .pipe(browserSync.stream({ match: "**/*.css" }));
}

// BrowserSync 초기화 함수
const initBrowserSync = (done) => {
    browserSync.init({
        proxy: "http://127.0.0.1:9292/", // shopify local주소
        notify: false, // 알림 표시 비활성화
        open: true, // 브라우저 자동 열기
    });
    done();
}

// 파일변경처리 함수
const handleScssChange = (filePath) => {

    console.log(`File ${filePath} was changed, processing...`);

    // Partial파일 변경 시 전체빌드
    if (path.basename(filePath).startsWith("_")) {
        console.log("Partial file detected. Rebuilding all styles...");
        return gulp.series(() => compileSass())(); // 전체 파일 빌드
    }

    console.log(`Rebuilding only the modified file...`);
    return gulp.series(() => compileSass([filePath]))(); // 변경된 파일만 빌드
}

// Watcher 설정 함수
const watchFiles = () => {
    gulp.watch("styles/**/*.scss").on("change", handleScssChange);
}

// 기본 Gulp 작업
const watch = gulp.series(initBrowserSync, watchFiles);
const build = gulp.series(() => compileSass(scssSrc));

// Gulp 작업 정의
exports.sass = build;
exports.watch = watch;
exports.default = gulp.series(build, watch);