// Quick interactive pill state toggle logic for budget pills
document.querySelectorAll('.no-scrollbar button').forEach(button => {
  button.addEventListener('click', function () {
    // Small tactile response
    this.classList.add('scale-95');
    setTimeout(() => this.classList.remove('scale-95'), 150);
  });
});
