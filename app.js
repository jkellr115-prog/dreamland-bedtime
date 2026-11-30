
const missions = [
    "👚 Put on pyjamas and brush teeth",
    "📺 Calm time — TV off and quiet activities",
    "📖 Toilet, get into bed and read a book",
    "🌙 Lights out by 20:30"
];

const missionsArea = document.getElementById("missions");
const starsDisplay = document.getElementById("stars");

let stars = 0;

function updateStars() {
    starsDisplay.textContent =
        `${stars} stars collected — ${stars * 10}p earned!`;
}

missions.forEach((mission) => {
    const button = document.createElement("button");

    button.textContent = `⭐ ${mission}`;
    button.className = "mission";

    button.addEventListener("click", () => {
        if (button.classList.contains("completed")) {
            return;
        }

        button.classList.add("completed");
        button.textContent = `✨ ${mission} — Done!`;

        stars++;
        updateStars();
    });

    missionsArea.appendChild(button);
});

updateStars();


// Magical bedtime countdown

const countdownDisplay = document.getElementById("countdown");

function updateCountdown() {
    const now = new Date();

    const bedtime = new Date();
    bedtime.setHours(20, 30, 0, 0);

    if (now >= bedtime) {
        countdownDisplay.textContent =
            "🌙 It's Dreamland time! Sweet dreams, Megan!";
        return;
    }

    const difference = bedtime - now;

    const hours = Math.floor(difference / (1000 * 60 * 60));
    const minutes = Math.floor((difference / (1000 * 60)) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    countdownDisplay.textContent =
        `✨ ${String(hours).padStart(2, "0")} : ${String(minutes).padStart(2, "0")} : ${String(seconds).padStart(2, "0")} ✨`;
}

updateCountdown();

setInterval(updateCountdown, 1000);
