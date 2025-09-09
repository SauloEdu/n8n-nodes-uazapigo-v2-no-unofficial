const gulp = require('gulp');

// Esta função encontra todos os arquivos .svg dentro da pasta 'nodes'
// e os copia para a pasta 'dist/nodes', mantendo a estrutura de diretórios.
function buildIcons() {
    return gulp.src(['nodes/**/*.svg'])
        .pipe(gulp.dest('dist/nodes'));
}

// Exporta a tarefa para que ela possa ser chamada pelo comando no package.json
exports['build:icons'] = buildIcons;