// CONFIGURATION
const PASSWORD = "03072025";
const LOCK_DELAY = 1000; // ms before unlock animation
const STORY_READING_TIME = 8000;
const TRANSITION_TIME = 4000;

// *****************************************************************************
// DATE LOCK CONFIGURATION
// Target: Feb 14, 2026 at 00:00:00 (Midnight)
// The month is 0-indexed in JS Date(year, month, day...), so Feb is 1.
// However, using string format "Feb 14, 2026 00:00:00" is easier and safer.
// *****************************************************************************
const TARGET_DATE = new Date("Feb 14, 2026 00:00:00").getTime();

// DOM ELEMENTS
const screens = {
    countdown: document.getElementById('countdown-screen'), // NEW
    lock: document.getElementById('lock-screen'),
    story: document.getElementById('story-section'),
    transition: document.getElementById('transition-screen'),
    questions: document.getElementById('questions-section'),
    final: document.getElementById('final-scene')
};

const inputs = {
    password: document.getElementById('password-input'),
    answer: document.getElementById('answer-input')
};

const unlockBtn = document.getElementById('unlock-btn');
const errorMsg = document.getElementById('error-msg');
const storyContainer = document.getElementById('story-text-container');
const continueStoryBtn = document.getElementById('continue-story-btn');
const ui = {
    timer: document.getElementById('timer'), // NEW
    questionText: document.getElementById('question-text'),
    nextBtn: document.getElementById('next-question-btn'),
    transitionText: document.getElementById('transition-text'),
    emailStatus: document.getElementById('email-status')
};

// ... (Data arrays remain same, skipping to init) ...

// --- INITIALIZATION ---
function init() {
    // Check Time Lock FIRST
    // DISABLED FOR TESTING - Uncomment the line below to re-enable time lock
    // checkTimeLock();

    // Standard Listeners
    unlockBtn.addEventListener('click', checkPassword);
    inputs.password.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkPassword();
    });

    continueStoryBtn.addEventListener('click', nextStoryPart);
    ui.nextBtn.addEventListener('click', handleNextQuestion);
}

// --- TIME LOCK LOGIC ---
function checkTimeLock() {
    const now = new Date().getTime();
    const distance = TARGET_DATE - now;

    if (distance > 0) {
        // IT IS TOO EARLY! Show Countdown, Hide Lock Screen.
        // We need to manually set classes because screens.lock is active by default in HTML
        screens.lock.classList.remove('active');
        screens.lock.classList.add('hidden');

        screens.countdown.classList.remove('hidden');
        screens.countdown.classList.add('active');

        // Start Timer Interval
        setInterval(updateTimer, 1000);
        updateTimer(); // Run once immediately
    } else {
        // IT IS TIME! Ensure Lock Screen is visible (default)
        // No action needed as HTML defaults to Lock Screen active
        console.log("Welcome to Valentine's Day.");
    }
}

function updateTimer() {
    const now = new Date().getTime();
    const distance = TARGET_DATE - now;

    if (distance < 0) {
        // Time reached while on page! Reload to unlock.
        location.reload();
        return;
    }

    // Calculations
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    // Display
    ui.timer.innerHTML = `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

const storyParagraphs = [
    `On 17th November 2024, everything began with a fight—but somehow ended with understanding. What started as conflict slowly softened into conversations, and conversations became friendship. Between honesty and time, something real began to grow.`,

    `On 3rd July 2025, courage spoke louder than fear. A confession turned friendship into love, and two hearts chose each other without hesitation. That day wasn’t just a proposal—it was a promise.`,

    `From our first hug on 12th July, to our first kiss on 18th August, and the deep trust we shared by 24th September—each moment brought us closer. Not rushed. Not forced. Just love, growing naturally into “us.”`
];

const quotes = [
    `“Some questions don’t ask for answers… they ask for honesty.”`,
    `“This is where the heart speaks.”`,
    `“Take your time, <span class="name-glow">Jerlin Prince Rosalla</span>. I’m right here.”`
];

const questions = [
    "Jerlin Prince Rosalla, when did you first realize I wasn’t just someone… but your someone?",
    "If one day the whole world turned against me, would you still choose me — and why?",
    "What part of me scares you the most to lose?",
    "If we were in a movie and this was the last scene, what would you say to me before the screen fades to black?",
    "Have I ever healed something in you without even knowing it?",
    "What memory of us do you replay in your head when you miss me the most?",
    "If loving me meant pain, distance, or sacrifice… would you still do it?",
    "What’s one thing you’ve never told me because you were afraid it would make you too vulnerable?",
    "Do you believe we met by chance, or do you think we were meant to find each other somehow?",
    "Be honest, Jerlin Prince Rosalla — what’s the smallest, silliest thing I do that secretly makes you fall for me even more?"
];

let state = {
    currentStoryIndex: 0,
    currentQuestionIndex: 0,
    answers: {}
};

// --- INITIALIZATION ---
function init() {
    unlockBtn.addEventListener('click', checkPassword);
    inputs.password.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkPassword();
    });

    continueStoryBtn.addEventListener('click', nextStoryPart);
    ui.nextBtn.addEventListener('click', handleNextQuestion);
}

// --- LOCK SCREEN LOGIC ---
function checkPassword() {
    const val = inputs.password.value;
    if (val === PASSWORD) {
        errorMsg.classList.add('hidden');
        unlockBtn.disabled = true;
        unlockBtn.innerText = "Unlocking...";

        // Enhance User Experience with a small delay
        setTimeout(() => {
            switchScreen('lock', 'story');
            startStoryMode();
        }, LOCK_DELAY);
    } else {
        errorMsg.classList.remove('hidden');
        inputs.password.value = "";
        inputs.password.classList.add('shake');
        setTimeout(() => inputs.password.classList.remove('shake'), 500);
    }
}

// --- STORY LOGIC ---
function startStoryMode() {
    state.currentStoryIndex = 0;
    showStoryParagraph(0);
}

function showStoryParagraph(index) {
    if (index >= storyParagraphs.length) {
        finishStoryMode();
        return;
    }

    storyContainer.innerHTML = `<p class="story-paragraph">${storyParagraphs[index]}</p>`;
    // Show continue button after a slight delay to ensure text is seen first
    continueStoryBtn.classList.add('hidden');
    setTimeout(() => {
        continueStoryBtn.classList.remove('hidden');
    }, 2000);
}

function nextStoryPart() {
    state.currentStoryIndex++;
    showStoryParagraph(state.currentStoryIndex);
}

function finishStoryMode() {
    switchScreen('story', 'transition');
    playTransition(0, () => {
        switchScreen('transition', 'questions');
        showQuestion(0);
    });
}

// --- TRANSITION LOGIC ---
function playTransition(quoteIndex, callback) {
    // Determine which quote to show. Cycle through them.
    const quote = quotes[quoteIndex % quotes.length];
    ui.transitionText.innerHTML = quote;

    setTimeout(() => {
        callback();
    }, TRANSITION_TIME);
}

// --- QUESTION LOGIC ---
function showQuestion(index) {
    if (index >= questions.length) {
        finishQuestions();
        return;
    }

    ui.questionText.innerHTML = questions[index]; // Use innerHTML to allow name glow if needed
    inputs.answer.value = ""; // Clear input

    // Auto-focus the textarea for "fill in the blank" feel
    setTimeout(() => inputs.answer.focus(), 500);
}

function handleNextQuestion() {
    const answer = inputs.answer.value.trim();
    if (!answer) {
        // Optional: Block empty answers? 
        // User requested "Honesty", maybe allow skipping? 
        // "This is not a quiz" implies no wrong answers, but empty is lazy. 
        // Let's lightly encourage input.
        inputs.answer.placeholder = "Please write something from your heart...";
        return;
    }

    // Save answer with the specific question text as the key for clarity in the email
    state.answers[questions[state.currentQuestionIndex]] = answer;

    state.currentQuestionIndex++;

    // Determine if we play a transition
    // Rotate lines between scenes. 
    // Maybe every 3 questions? Or just one big transition was enough?
    // "Rotate these between scenes" usually implies between major blocks.
    // Let's do a transitions every 3 questions to break it up and make it cinematic.
    if (state.currentQuestionIndex < questions.length && state.currentQuestionIndex % 3 === 0) {
        switchScreen('questions', 'transition');
        const quoteIdx = Math.floor(state.currentQuestionIndex / 3);
        playTransition(quoteIdx, () => {
            switchScreen('transition', 'questions');
            showQuestion(state.currentQuestionIndex);
        });
    } else {
        showQuestion(state.currentQuestionIndex);
    }
}

function finishQuestions() {
    // Time to send email and show final scene
    sendEmail();
    switchScreen('questions', 'final');
}

// --- EMAIL LOGIC (VIA FORMSPREE) ---
function sendEmail() {
    // -------------------------------------------------------------------------
    // IMPORTANT: FORMSPREE ENDPOINT
    // -------------------------------------------------------------------------
    const FORMSPREE_ENDPOINT = "https://formspree.io/f/xykdgjby";

    ui.emailStatus.innerText = "Sending your answers to Abishek...";

    // Prepare data
    const data = {
        subject: "Jerlin Prince Rosalla’s Heart — Valentine’s Answers 💌",
        message: formatAnswersForEmail(state.answers),
        _replyto: "jerlin.app@example.com" // Optional, just for formspree structure
    };

    if (FORMSPREE_ENDPOINT.includes("YOUR_FORM_ID")) {
        setTimeout(() => {
            ui.emailStatus.innerText = "I’ll treasure this forever. (Test Mode: Add your Formspree Link!)";
        }, 2000);
        return;
    }

    fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
        .then(response => {
            if (response.ok) {
                console.log('SUCCESS');
                ui.emailStatus.innerText = "I’ll treasure this forever.";
            } else {
                console.log('FAILED', response);
                ui.emailStatus.innerText = "Couldn't send automatically, but I know you answered with love.";
                response.json().then(data => {
                    if (Object.hasOwn(data, 'errors')) {
                        console.error(data["errors"].map(error => error["message"]).join(", "));
                    } else {
                        console.error("Oops! There was a problem submitting your form");
                    }
                });
            }
        })
        .catch(error => {
            console.error('Error:', error);
            ui.emailStatus.innerText = "Errors in connection... but the heart connects.";
        });
}

function formatAnswersForEmail(answers) {
    let formatted = "";
    for (const [key, value] of Object.entries(answers)) {
        formatted += `${key}:\n${value}\n\n`;
    }
    return formatted;
}

// --- UTILS ---
function switchScreen(fromId, toId) {
    const fromEl = screens[fromId];
    const toEl = screens[toId];

    fromEl.classList.remove('active');
    setTimeout(() => {
        fromEl.classList.add('hidden');
        toEl.classList.remove('hidden');
        // Small delay to allow display:block to apply before opacity transition
        setTimeout(() => {
            toEl.classList.add('active');
        }, 50);
    }, 1500); // 1.5s fade out matches CSS
}

init();
