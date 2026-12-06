/* Shared Christmas snowfall and star animation.
 * Add <div class="snowfall" id="snowfall" aria-hidden="true"></div>
 * and include this script plus css/snowfall.css on any page.
 */
(function initializeSnowfall() {
  'use strict';

  // Christmas particles use staggered phases and gently irregular drift.
  // The SVG star is a separate particle with its own position history.
  const snowfall = document.getElementById('snowfall');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  if (snowfall && !reduceMotion) {
    const random = (min, max) => min + Math.random() * (max - min);
    const randomInt = (min, max) => Math.floor(random(min, max + 1));
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const symbols = ['❄', '❅', '❆'];
    const flakeCount = randomInt(22, 30);
  
    // A lightly jittered grid avoids both rigid columns and accidental clustering.
    for (let index = 0; index < flakeCount; index += 1) {
      // Each particle receives an independent horizontal position.
      const left = random(1, 99);
      const duration = random(15, 26);
      const flake = document.createElement('span');
  
      flake.className = 'snowflake';
      flake.textContent = symbols[randomInt(0, symbols.length - 1)];
      flake.style.left = `${left.toFixed(2)}%`;
      flake.style.fontSize = `${random(9, 18).toFixed(1)}px`;
      flake.style.opacity = random(.32, .82).toFixed(2);
      flake.style.animationDuration = `${duration.toFixed(2)}s`;
      flake.style.animationDelay = `${random(-duration, 0).toFixed(2)}s`;
      flake.style.setProperty('--sway-1', `${random(-22, 22).toFixed(1)}px`);
      flake.style.setProperty('--sway-2', `${random(-26, 26).toFixed(1)}px`);
      flake.style.setProperty('--sway-3', `${random(-22, 22).toFixed(1)}px`);
      flake.style.setProperty('--sway-4', `${random(-26, 26).toFixed(1)}px`);
      snowfall.appendChild(flake);
    }
  
    // Each star is an independent particle with its own position and lifecycle.
    // Positions are re-rolled after every completed fall, not just on page load.
    const starCount = 1;
    const activeStarPositions = [];
  
    function pickStarPosition() {
      const candidates = Array.from({ length: 95 }, (_, index) => index + 3)
        .filter((position) => activeStarPositions.every(
          (previous) => Math.abs(position - previous) >= 12
        ));
      const pool = candidates.length
        ? candidates
        : Array.from({ length: 95 }, (_, index) => index + 3);
      return pool[randomInt(0, pool.length - 1)];
    }
  
    function randomizeStar(star, initial = false) {
      const oldPosition = Number.parseFloat(star.style.left);
      const nextPosition = pickStarPosition();
  
      if (Number.isFinite(oldPosition)) {
        const oldIndex = activeStarPositions.indexOf(oldPosition);
        if (oldIndex !== -1) activeStarPositions.splice(oldIndex, 1);
      }
  
      star.style.left = `${nextPosition}%`;
      activeStarPositions.push(nextPosition);
      star.style.setProperty('--star-size', `${random(26, 48).toFixed(1)}px`);
      // The shared falling keyframes require these drift values on the star too.
      star.style.setProperty('--sway-1', `${random(-22, 22).toFixed(1)}px`);
      star.style.setProperty('--sway-2', `${random(-26, 26).toFixed(1)}px`);
      star.style.setProperty('--sway-3', `${random(-22, 22).toFixed(1)}px`);
      star.style.setProperty('--sway-4', `${random(-26, 26).toFixed(1)}px`);
      star.style.setProperty('--star-opacity', random(.68, 1).toFixed(2));
      star.style.setProperty('--star-blur', `${random(0, 0.35).toFixed(2)}px`);
      star.style.animationDuration = `${random(14, 25).toFixed(2)}s`;
  
      const art = star.querySelector('.star-art');
      if (art) {
        art.style.animationDuration = `${random(2.1, 4.2).toFixed(2)}s`;
        art.style.animationDelay = initial ? `${random(-4.2, 0).toFixed(2)}s` : '0s';
      }
    }
  
    for (let index = 0; index < starCount; index += 1) {
      const star = document.createElement('span');
      star.className = 'christmas-star';
      star.setAttribute('aria-hidden', 'true');
      star.innerHTML = '<svg class="star-art" viewBox="0 0 28 28" focusable="false"><defs><linearGradient id="portfolioStarGold-' + index + '" x1="4" y1="2" x2="24" y2="26" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FEF08A"/><stop offset="50%" stop-color="#FACC15"/><stop offset="100%" stop-color="#D97706"/></linearGradient></defs><path d="M14 1.8L17.35 9.2L25.4 10.1L19.35 15.55L21.05 23.5L14 19.45L6.95 23.5L8.65 15.55L2.6 10.1L10.65 9.2L14 1.8Z" fill="url(#portfolioStarGold-' + index + ')" stroke="#FEF9C3" stroke-width=".9" stroke-linejoin="round"/><circle cx="14" cy="13.5" r="2.2" fill="#FFFBEB" opacity=".85"/></svg>';
  
      randomizeStar(star, true);
      star.style.animationDelay = `${random(-25, 0).toFixed(2)}s`;
  
      // Reposition the star only once every 2 minutes.
      // Keep the 15-second CSS transition so each move remains smooth.
      window.setInterval(() => {
        randomizeStar(star);
      }, 120000);
  
      snowfall.appendChild(star);
    }
  
    document.addEventListener('visibilitychange', () => {
      snowfall.classList.toggle('animations-paused', document.hidden);
    });
  }
})();
