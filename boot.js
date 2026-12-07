/* Runs before the page paints: hides the screen so the power-on animation starts from black.
   If script.js never starts (blocked or failed), the screen is shown anyway after 5 seconds. */
document.documentElement.classList.add('boot');
setTimeout(function () { if (!window.__vox) document.documentElement.classList.remove('boot'); }, 5000);
