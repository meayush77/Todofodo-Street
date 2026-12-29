const fs = require('fs');

// Create public folder
fs.mkdirSync('public', { recursive: true });

// Copy game
fs.copyFileSync(
    'Todu-Fodu-Streets.html',
    'public/index.html'
);

// Copy game guide
fs.copyFileSync(
    'Todu-Fodu-Guide.html',
    'public/Todu-Fodu-Guide.html'
);

// Copy game logo
fs.copyFileSync(
    'Todu-Fodu-Games.svg',
    'public/Todu-Fodu-Games.svg'
);

console.log('Vercel build completed successfully!');