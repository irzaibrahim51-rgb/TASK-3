const questions = [
    {
        question: "What does HTML stand for?",
        options: ["Hyper Text Preprocessor", "Hyper Text Markup Language", "Hyper Text Multiple Language", "Hyper Tool Multi Language"],
        answer: 1
    },
    {
        question: "What does CSS stand for?",
        options: ["Common Style Sheet", "Colorful Style Sheet", "Computer Style Sheet", "Cascading Style Sheet"],
        answer: 3
    },
    {
        question: "Which of the following is a JavaScript framework?",
        options: ["React", "Laravel", "Django", "Flask"],
        answer: 0
    },
    {
        question: "How do you write 'Hello World' in an alert box?",
        options: ["msgBox('Hello World');", "alertBox('Hello World');", "msg('Hello World');", "alert('Hello World');"],
        answer: 3
    },
    {
        question: "Which event occurs when the user clicks on an HTML element?",
        options: ["onchange", "onclick", "onmouseclick", "onmouseover"],
        answer: 1
    },
    {
        question: "What does PHP stand for?",
        options: ["Private Home Page", "Personal Hypertext Processor", "PHP: Hypertext Preprocessor", "Program Hypertext Processor"],
        answer: 2
    },
    {
        question: "Which property is used to change the background color in CSS?",
        options: ["color", "bgcolor", "background-color", "background"],
        answer: 2
    },
    {
        question: "Inside which HTML element do we put the CSS?",
        options: ["<style>", "<css>", "<script>", "<link>"],
        answer: 0
    },
    {
        question: "How do you create a function in JavaScript?",
        options: ["function myFunction()", "function:myFunction()", "function = myFunction()", "def myFunction()"],
        answer: 0
    },
    {
        question: "Which of these is not a valid CSS framework?",
        options: ["Bootstrap", "Tailwind", "Django", "Bulma"],
        answer: 2
    },
    {
        question: "Which tag is used to create a hyperlink in HTML?",
        options: ["<link>", "<a>", "<href>", "<hyper>"],
        answer: 1
    },
    {
        question: "What does API stand for?",
        options: ["Application Programming Interface", "Advanced Program Integration", "Application Process Integration", "Automated Programming Interface"],
        answer: 0
    },
    {
        question: "Which keyword is used to declare a block-scoped variable in modern JavaScript?",
        options: ["var", "let", "def", "int"],
        answer: 1
    },
    {
        question: "In CSS, what does 'margin: 0 auto;' typically do?",
        options: ["Removes all margins", "Centers the element vertically", "Centers the element horizontally", "Makes the element take full width"],
        answer: 2
    },
    {
        question: "What does JSON stand for?",
        options: ["JavaScript Object Notation", "Java Syntax Object Network", "JavaScript Outline Name", "Java Standard Output Network"],
        answer: 0
    },
    {
        question: "Which HTTP method is used to retrieve data from a server?",
        options: ["POST", "PUT", "DELETE", "GET"],
        answer: 3
    },
    {
        question: "What is the correct syntax for a JavaScript arrow function?",
        options: ["() => {}", "function => {}", "() -> {}", "=> () {}"],
        answer: 0
    },
    {
        question: "Which HTML attribute specifies an alternate text for an image, if the image cannot be displayed?",
        options: ["src", "title", "alt", "href"],
        answer: 2
    },
    {
        question: "What is the purpose of the 'z-index' property in CSS?",
        options: ["Controls opacity", "Controls zooming level", "Controls font size", "Controls stacking order"],
        answer: 3
    },
    {
        question: "What is the result of 'typeof null' in JavaScript?",
        options: ["null", "undefined", "object", "string"],
        answer: 2
    }
];

// DOM Elements
const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');
const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');

const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const questionProgress = document.getElementById('question-progress');
const scoreDisplay = document.getElementById('score-display');
const progressBar = document.getElementById('progress-bar');
const finalScore = document.getElementById('final-score');
const resultMessage = document.getElementById('result-message');
const totalElements = document.querySelectorAll('.total');
const timerDisplay = document.getElementById('timer-display');

// State variables
let currentQuestionIndex = 0;
let score = 0;
let hasAnswered = false;
let timeLeft = 1200;
let timerInterval;
let audioCtx;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function playSound(type) {
    if (!audioCtx) return;
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    if (type === 'correct') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1046.50, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
    } else {
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(300, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(80, audioCtx.currentTime + 0.4);
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.4);
    }
}

// Initialize
function init() {
    totalElements.forEach(el => el.textContent = `/ ${questions.length * 10}`);
    startBtn.addEventListener('click', startQuiz);
    nextBtn.addEventListener('click', handleNextButton);
    restartBtn.addEventListener('click', restartQuiz);
}

function startQuiz() {
    initAudio();
    startScreen.classList.remove('active');
    quizScreen.classList.add('active');
    currentQuestionIndex = 0;
    score = 0;
    startTimer();
    loadQuestion();
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remSeconds = seconds % 60;
    return `${minutes}:${remSeconds < 10 ? '0' : ''}${remSeconds}`;
}

function startTimer() {
    timeLeft = 1200;
    timerDisplay.textContent = formatTime(timeLeft);
    timerDisplay.style.color = 'var(--primary)';
    
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = formatTime(timeLeft);
        
        if (timeLeft <= 60) {
            timerDisplay.style.color = 'var(--error)';
        }
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timeOut();
        }
    }, 1000);
}

function timeOut() {
    showResults();
}

function loadQuestion() {
    hasAnswered = false;
    nextBtn.classList.add('hidden');
    
    const currentQuestion = questions[currentQuestionIndex];
    questionText.textContent = currentQuestion.question;
    questionProgress.textContent = `Question ${currentQuestionIndex + 1} / ${questions.length}`;
    scoreDisplay.textContent = `Score: ${score}`;
    
    // Update progress bar
    const progressPercentage = ((currentQuestionIndex) / questions.length) * 100;
    progressBar.style.width = `${progressPercentage}%`;

    // Clear previous options
    optionsContainer.innerHTML = '';

    // Render options
    currentQuestion.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.classList.add('option-btn');
        const span = document.createElement('span');
        span.textContent = option;
        button.appendChild(span);
        button.addEventListener('click', () => selectOption(index, button));
        optionsContainer.appendChild(button);
    });
}

function selectOption(selectedIndex, selectedButton) {
    if (hasAnswered) return;
    hasAnswered = true;

    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedIndex === currentQuestion.answer;
    const allButtons = optionsContainer.querySelectorAll('.option-btn');

    // Disable all buttons
    allButtons.forEach(btn => btn.classList.add('disabled'));

    if (isCorrect) {
        playSound('correct');
        selectedButton.classList.add('correct');
        // Add checkmark icon
        selectedButton.innerHTML += '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
        score += 10;
        scoreDisplay.textContent = `Score: ${score}`;
    } else {
        playSound('incorrect');
        selectedButton.classList.add('incorrect');
        // Add cross icon
        selectedButton.innerHTML += '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
        
        // Highlight correct option
        const correctButton = allButtons[currentQuestion.answer];
        correctButton.classList.add('correct');
        correctButton.innerHTML += '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
    }

    // Show next button
    if (currentQuestionIndex === questions.length - 1) {
        nextBtn.textContent = 'Submit';
    } else {
        nextBtn.textContent = 'Next Question';
    }
    nextBtn.classList.remove('hidden');
}

function handleNextButton() {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        loadQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    clearInterval(timerInterval);
    quizScreen.classList.remove('active');
    resultScreen.classList.add('active');
    
    // Final progress bar fill
    progressBar.style.width = '100%';
    
    finalScore.textContent = score;
    
    const maxScore = questions.length * 10;
    const percentage = score / maxScore;
    
    if (percentage === 1) {
        resultMessage.textContent = "Perfect score! You're a genius! 🌟";
    } else if (percentage >= 0.8) {
        resultMessage.textContent = "Great job! Almost perfect! 👏";
    } else if (percentage >= 0.5) {
        resultMessage.textContent = "Good effort! Keep learning! 👍";
    } else {
        resultMessage.textContent = "Better luck next time! 📚";
    }
}

function restartQuiz() {
    resultScreen.classList.remove('active');
    startQuiz();
}

// Start the app
init();
