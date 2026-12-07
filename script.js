// Artify: navigation, gallery filtering, practice progress, quiz, and form validation.
document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  if (menuToggle && nav) menuToggle.addEventListener('click', () => nav.classList.toggle('open'));

  // Gallery category filtering (DOM manipulation)
  const filters = document.querySelectorAll('#galleryFilters .filter');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const galleryMessage = document.getElementById('galleryMessage');
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(b => b.classList.remove('active'));
    button.classList.add('active');
    const category = button.dataset.filter;
    let visible = 0;
    galleryItems.forEach(item => {
      const show = category === 'all' || item.dataset.category === category;
      item.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (galleryMessage) galleryMessage.textContent = `${visible} artwork${visible === 1 ? '' : 's'} displayed.`;
  }));

  // Checklist progress is stored locally in this browser.
  const checks = document.querySelectorAll('#checklist input[type="checkbox"]');
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');
  const storageKey = 'artify-practice-progress';
  function updateProgress() {
    const completed = Array.from(checks).filter(c => c.checked).length;
    if (progressFill) progressFill.style.width = checks.length ? `${completed / checks.length * 100}%` : '0%';
    if (progressText) progressText.textContent = `${completed} of ${checks.length} completed`;
    checks.forEach(c => c.closest('label').classList.toggle('done', c.checked));
    try { localStorage.setItem(storageKey, JSON.stringify(Array.from(checks).map(c => c.checked))); } catch(e) {}
  }
  if (checks.length) {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      checks.forEach((c, i) => c.checked = Boolean(saved[i]));
    } catch(e) {}
    checks.forEach(c => c.addEventListener('change', updateProgress));
    updateProgress();
  }
  const reset = document.getElementById('resetProgress');
  if (reset) reset.addEventListener('click', () => { checks.forEach(c => c.checked = false); updateProgress(); });

  // Quiz with score and instant feedback.
  const questions = [
    {q:'Which pencil grade is generally softer and darker?', options:['H','HB','B','2H'], answer:2, explain:'B grades have softer graphite and generally make darker marks.'},
    {q:'Which medium is known for drying relatively quickly?', options:['Acrylic','Oil paint','Traditional oil pastel','Wet oil paint'], answer:0, explain:'Acrylic paint usually dries much faster than oil paint.'},
    {q:'What is the area where sky and ground appear to meet in perspective?', options:['Contour','Horizon line','Cast shadow','Texture'], answer:1, explain:'The horizon line represents eye level in a perspective drawing.'},
    {q:'Which primary colors are commonly taught in traditional pigment mixing?', options:['Green, orange, violet','Red, yellow, blue','Black, white, grey','Pink, teal, brown'], answer:1, explain:'Red, yellow and blue are a traditional basic pigment-color model.'},
    {q:'What does hatching use to suggest shading?', options:['Dots only','Flat color blocks','Parallel lines','Water'], answer:2, explain:'Hatching uses repeated lines to build tonal areas.'}
  ];
  const quizQuestion = document.getElementById('quizQuestion');
  const quizOptions = document.getElementById('quizOptions');
  const feedback = document.getElementById('quizFeedback');
  const nextButton = document.getElementById('nextQuestion');
  const quizScore = document.getElementById('quizScore');
  let questionIndex = 0, score = 0, answered = false;
  function loadQuestion() {
    if (!quizQuestion || !quizOptions) return;
    answered = false;
    const q = questions[questionIndex];
    quizQuestion.textContent = `Question ${questionIndex + 1} of ${questions.length}: ${q.q}`;
    quizOptions.innerHTML = '';
    q.options.forEach((option, index) => {
      const btn = document.createElement('button');
      btn.textContent = option;
      btn.type = 'button';
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const all = quizOptions.querySelectorAll('button');
        all.forEach(b => b.disabled = true);
        if (index === q.answer) { score++; btn.classList.add('correct'); feedback.textContent = 'Correct! ' + q.explain; }
        else { btn.classList.add('wrong'); all[q.answer].classList.add('correct'); feedback.textContent = 'Not quite. ' + q.explain; }
      });
      quizOptions.appendChild(btn);
    });
    if (feedback) feedback.textContent = '';
    if (nextButton) nextButton.textContent = questionIndex === questions.length - 1 ? 'See my score →' : 'Next question →';
  }
  if (nextButton && quizQuestion && quizOptions) {
    loadQuestion();
    nextButton.addEventListener('click', () => {
      if (!answered) { feedback.textContent = 'Choose an answer before continuing.'; return; }
      if (questionIndex < questions.length - 1) { questionIndex++; loadQuestion(); }
      else {
        quizQuestion.textContent = 'Quiz complete!';
        quizOptions.innerHTML = '';
        feedback.textContent = '';
        quizScore.hidden = false;
        quizScore.textContent = `You scored ${score} out of ${questions.length}. ${score === questions.length ? 'Amazing work!' : 'Keep practicing—you are learning!'}`;
        nextButton.textContent = 'Restart quiz ↻';
        nextButton.onclick = () => { questionIndex = 0; score = 0; quizScore.hidden = true; nextButton.onclick = null; loadQuestion(); };
      }
    });
  }

  // Client-side form validation: no backend submission is performed.
  const form = document.getElementById('artForm');
  if (form) form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('studentName');
    const email = document.getElementById('studentEmail');
    const goal = document.getElementById('goal');
    const nameError = document.getElementById('nameError');
    const emailError = document.getElementById('emailError');
    const goalError = document.getElementById('goalError');
    const message = document.getElementById('formMessage');
    nameError.textContent = name.value.trim().length < 2 ? 'Please enter at least 2 characters.' : '';
    emailError.textContent = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Please enter a valid email address.';
    goalError.textContent = goal.value.trim().length < 10 ? 'Your goal must be at least 10 characters.' : '';
    if (nameError.textContent || emailError.textContent || goalError.textContent) {
      message.textContent = 'Please fix the highlighted fields.';
      message.className = 'form-fail';
    } else {
      message.textContent = `Thanks, ${name.value.trim()}! Your practice goal has been recorded in this demo.`;
      message.className = 'form-success';
      form.reset();
    }
  });
});