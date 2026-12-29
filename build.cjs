
fs.mkdirSync('public', { recursive: true });


fs.copyFileSync(
    'Todu-Fodu-Streets.html',
    'public/index.html'
);


fs.copyFileSync(
    'Todu-Fodu-Guide.html',
    'public/Todu-Fodu-Guide.html'
);


console.log('Vercel build completed successfully!');