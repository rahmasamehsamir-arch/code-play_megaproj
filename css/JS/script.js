
const questions = [

    {
        question: "What would you most likely do if you had a completely free weekend?",
        answers: [
            "Go somewhere I've never been before",
            "Spend time creating something new",
            "Learn something interesting or solve a challenging problem",
            "Meet friends and enjoy some fun activities."
        ]
    },

    {
        question: "You're given a task you've never done before. What's your first reaction?",
        answers: [
            "Excited! I love trying unfamiliar things.",
            "Think of a creative way to approach it.",
            "Break it into smaller steps and make a plan.",
            "Ask others to join me and figure it out together."
        ]
    },

    {
        question: "Which environment would make you feel most comfortable?",
        answers: [
            "A place full of new experiences and opportunities.",
            "A space where I can express my imagination freely.",
            "A quiet place where I can focus and think.",
            "A lively place surrounded by interesting people."
        ]
    },

    {
        question: "Which description sounds most like you?",
        answers: [
            "The adventurous one who is always up for something new.",
            "The imaginative one who always has unique ideas.",
            "The thoughtful one who gives great advice.",
            "The energetic one who brings everyone together."
        ]
    },

    {
        question: "If you could have one special ability, what would you choose?",
        answers: [
            "Explore anywhere in the world instantly.",
            "Bring anything I imagine to life.",
            "Understand and solve any complex problem.",
            "Connect with anyone and communicate effortlessly."
        ]
    }

];
const personalities = {

    explorer: {
        name: "The Explorer",
        description: "You are curious, adventurous and spontaneous. You love discovering new things and stepping outside your comfort zone!"
    },

    creative: {
        name: "The Creative",
        description: "Your imagination has no limits! You see the world differently and always find unique ways to express yourself."
    },

    strategist: {
        name: "The Strategist",
        description: "You are logical, thoughtful and analytical. You enjoy solving problems and understanding things deeply."
    },

    social: {
        name: "The Social Spark",
        description: "You bring energy wherever you go! You love connecting with people and making every moment memorable."
    }

};
let currentQuestion = 0;
let userAnswers = [];
let questionElement = document.getElementById("question");
let answers = document.querySelectorAll(".q1");
let backButton = document.getElementById("backBtn");
let card = document.querySelector(".card3");
function displayQuestion() {

   
    let current = questions[currentQuestion];
    questionElement.textContent = current.question;
    answers.forEach(function(answer, index) {

        answer.textContent = (index + 1) + ". " + current.answers[index];

    });

    backButton.style.display =
        currentQuestion === 0 ? "none" : "inline-block";

}


function selectAnswer(index) {

 
    const types = [
        "explorer",
        "creative",
        "strategist",
        "social"
    ];

  
    userAnswers[currentQuestion] = types[index];

  
    currentQuestion++;

  
    if (currentQuestion < questions.length) {

        displayQuestion();

    } else {

        showResult();

    }

}




answers.forEach(function(answer, index) {

    answer.addEventListener("click", function() {

        selectAnswer(index);

    });

});




backButton.addEventListener("click", function() {

    if (currentQuestion > 0) {

        currentQuestion--;

        displayQuestion();

    }

});




function showResult() {

    
    let scores = {
        explorer: 0,
        creative: 0,
        strategist: 0,
        social: 0
    };

    userAnswers.forEach(function(type) {

        scores[type]++;

    });


    let highestScore = Math.max(...Object.values(scores));

    let winners = Object.keys(scores).filter(function(type) {

        return scores[type] === highestScore;

    });


    let resultNames = winners.map(function(type) {
        return personalities[type].name;
    });

    let resultDescriptions = winners.map(function(type) {
        return personalities[type].description;
    });


    questionElement.style.display = "none";

    answers.forEach(function(answer) {
        answer.style.display = "none";
    });

    backButton.style.display = "none";

  
    let result = document.createElement("div");

    result.id = "finalResult";

    result.innerHTML = `
        <h2>Your Vibe Is...</h2>

        <h1>${resultNames.join(" + ")}</h1>

        <p>${resultDescriptions.join("<br><br>")}</p>

        <button id="restartBtn" class="btn">
            Play Again
        </button>
    `;

    card.appendChild(result);

    if (window.CodePlayScores) {
        CodePlayScores.submit("vibe", { vibe: resultNames.join(" + ") });
    }


    document.getElementById("restartBtn")
        .addEventListener("click", restartQuiz);

}



function restartQuiz() {

  
    currentQuestion = 0;

   
    userAnswers = [];

    document.getElementById("finalResult").remove();

   
    questionElement.style.display = "block";

    answers.forEach(function(answer) {
        answer.style.display = "block";
    });

    displayQuestion();

}



displayQuestion();
