// Nur die Next Hülle nutzt PostCSS. Die Vite Vorschau nutzt @tailwindcss/vite (siehe vite.config.ts).
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};

export default config;
