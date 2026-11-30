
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
