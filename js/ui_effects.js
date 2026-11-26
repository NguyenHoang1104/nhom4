document.addEventListener("pointermove", (event) => {
  const surface = event.target.closest(".cipher-card, button");
  if (!surface) return;

  const bounds = surface.getBoundingClientRect();
  const pointerX = ((event.clientX - bounds.left) / bounds.width) * 100;
  const pointerY = ((event.clientY - bounds.top) / bounds.height) * 100;

  surface.style.setProperty("--pointer-x", `${pointerX}%`);
  surface.style.setProperty("--pointer-y", `${pointerY}%`);
});

document.addEventListener("pointerdown", (event) => {
  const button = event.target.closest("button");
  if (!button || event.button !== 0) return;

  const bounds = button.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "click-ripple";
  ripple.setAttribute("aria-hidden", "true");
  ripple.style.left = `${event.clientX - bounds.left}px`;
  ripple.style.top = `${event.clientY - bounds.top}px`;
  button.append(ripple);
  ripple.addEventListener("animationend", () => ripple.remove(), {
    once: true,
  });
});
