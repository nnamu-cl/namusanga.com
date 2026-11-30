// Tailwind 3 config: Naru's tokens (colour, fonts, easing, link-line animation).
// Build: from theme/, `npx tailwindcss@3.4.17 -i assets/css/src.css -o assets/css/screen.css --minify`
module.exports = {
  content: ["./*.hbs", "./partials/**/*.hbs", "./assets/js/site.js", "./assets/js/article.js"],
  theme: {
    extend: {
      fontFamily: {
        opensans: ["Open Sans", "sans-serif"],
        lora: ["Lora", "serif"],
        poppins: ["Poppins", "sans-serif"],
      },
      colors: { themecolor: "#EBE5DC" },
      transitionTimingFunction: { custom: "cubic-bezier(0.165, 0.84, 0.44, 1)" },
      keyframes: {
        lineout: { "0%": { transform: "scaleX(1)", transformOrigin: "100% 50%" }, "100%": { transform: "scaleX(0)", transformOrigin: "100% 50%" } },
        linein: { "0%": { transform: "scaleX(0)", transformOrigin: "0% 50%" }, "100%": { transform: "scaleX(1)", transformOrigin: "0% 50%" } },
      },
      animation: {
        lineOut: "lineout 0.3s cubic-bezier(0.165, 0.84, 0.44, 1) both",
        lineIn: "linein 0.3s cubic-bezier(0.165, 0.84, 0.44, 1) both",
      },
    },
  },
  plugins: [],
};
