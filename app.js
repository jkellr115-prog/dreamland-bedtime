
// MEGAN'S DREAMLAND ⭐

// Our four bedtime missions
const missions = [
    "👚 Put on pyjamas and brush teeth",
    "📺 Calm time — TV off and quiet activities",
    "📖 Toilet, get into bed and read a book",
    "🌙 Lights out by 20:30"
];

// Find the areas on our webpage
const missionsArea = document.getElementById("missions");
const starsDisplay = document.getElementById("stars");
const countdownDisplay = document.getElementById("countdown");

// Today's date, used to keep each day's rewards separate
const today = new Date().toLocaleDateString("en-CA");

// Load previously saved progress
let dreamlandData = JSON.parse(
    localStorage.getItem("dreamlandData") || '{"days":{}}'
);

dreamlandData.payments = dreamlandData.payments || {};

// Create today's record if one doesn't exist
if (!dreamlandData.days[today]) {
    dreamlandData.days[today] = {
        completed: [false, false, false, false]
    };
}

let completed = dreamlandData.days[today].completed;

// Save progress and nightly completion bonus
function saveProgress() {
    const bonus = completed.every(Boolean) ? 10 : 0;

    dreamlandData.days[today].completed = completed;
    dreamlandData.days[today].bonus = bonus;

    localStorage.setItem(
        "dreamlandData",
        JSON.stringify(dreamlandData)
    );
}

// Count completed missions and calculate bonus
function updateStars() {
    const stars = completed.filter(Boolean).length;

    const bonus = stars === 4 ? 10 : 0;
    const totalMoney = (stars * 10) + bonus;

    let message = `${stars} stars collected — ${stars * 10}p earned!`;

    if (bonus > 0) {
        message += ` 🎉 Plus 10p completion bonus!`;
    }

    starsDisplay.textContent =
        `${message} Total: ${totalMoney}p`;

    saveProgress();
}

// Create the mission buttons
missions.forEach((mission, index) => {
    const button = document.createElement("button");

    button.className = "mission";

    function updateButton() {
        if (completed[index]) {
            button.classList.add("completed");
            button.textContent = `✨ ${mission} — Done!`;
        } else {
            button.classList.remove("completed");
            button.textContent = `⭐ ${mission}`;
        }
    }

    // Restore the saved state
    updateButton();

    // Tap again to complete or undo a mission
    button.addEventListener("click", () => {
        completed[index] = !completed[index];

        updateButton();
        updateStars();
    });

    missionsArea.appendChild(button);
});

// Show the saved star total
updateStars();


// MAGICAL BEDTIME COUNTDOWN 🌙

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

    const hours = Math.floor(difference / 3600000);
    const minutes = Math.floor((difference / 60000) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    countdownDisplay.textContent =
        `✨ ${String(hours).padStart(2, "0")} : ${String(minutes).padStart(2, "0")} : ${String(seconds).padStart(2, "0")} ✨`;
}

updateCountdown();
setInterval(updateCountdown, 1000);


// PARENT AREA PIN LOCK 🔐

const parentButton = document.getElementById("parentButton");
const parentArea = document.getElementById("parentArea");

const approveRewardButton = document.getElementById("approveRewardButton");
const approvalStatus = document.getElementById("approvalStatus");

const closeParentButton = document.getElementById("closeParentButton");

closeParentButton.addEventListener("click", () => {
    parentArea.style.display = "none";
    parentButton.textContent = "🔐 Parent Area";
});

parentButton.addEventListener("click", () => {

    // Check whether a PIN has already been created
    let savedPin = localStorage.getItem("dreamlandParentPin");

    // Ask the parent to create a PIN on first use
    if (!savedPin) {
        const newPin = prompt("Create your 4-digit Parent PIN:");

        if (!newPin || !/^\d{4}$/.test(newPin)) {
            alert("Please enter exactly 4 numbers.");
            return;
        }

        localStorage.setItem("dreamlandParentPin", newPin);
        savedPin = newPin;

        alert("Your Parent PIN has been created!");
    }

    // Ask for the PIN
    const enteredPin = prompt("🔐 Enter your Parent PIN:");

if (enteredPin === savedPin) {
    parentArea.style.display = "block";
    parentButton.textContent = "🔓 Parent Area Open";
    renderParentDashboard();
} else {
        alert("Incorrect PIN. Try again!");
    }
});


// WEEKLY REWARD HISTORY 👑

function getWeekStart(dateString) {
    const date = new Date(dateString + "T12:00:00");
    const day = date.getDay();

    // Monday is the first day of our week
    const difference = day === 0 ? -6 : 1 - day;

    date.setDate(date.getDate() + difference);
    return date.toLocaleDateString("en-CA");
}

// Calculate total weekly earnings, including nightly bonuses
function getWeeklyStars(weekStart) {
    let total = 0;

    Object.keys(dreamlandData.days).forEach(date => {
        if (getWeekStart(date) === weekStart) {
            const day = dreamlandData.days[date];

            const stars = day.completed.filter(Boolean).length;
            const bonus = day.bonus || 0;

            total += (stars * 10) + bonus;
        }
    });

    return total;
}

function renderParentDashboard() {
    const weekStart = getWeekStart(today);
    const weeklyEarnings = getWeeklyStars(weekStart);
    const weeklyStars = Object.keys(dreamlandData.days).reduce((total, date) => {
    if (getWeekStart(date) === weekStart) {
        return total + dreamlandData.days[date].completed.filter(Boolean).length;
    }
    return total;
}, 0);

const weeklyMoney = (weeklyEarnings / 100).toFixed(2);

    const payment = dreamlandData.payments[weekStart];

if (payment) {
    approvalStatus.textContent =
        `✅ Approved: £${payment.amount} on ${payment.approvedOn}`;
    approveRewardButton.disabled = true;
} else {
    approvalStatus.textContent = "This week's reward is awaiting approval.";
    approveRewardButton.disabled = false;
}

    document.getElementById("weeklyStars").textContent =
        `${weeklyStars} stars collected`;

    document.getElementById("weeklyMoney").textContent =
        `£${weeklyMoney} earned`;

    const dailyHistory = document.getElementById("dailyHistory");
    dailyHistory.innerHTML = "";

    const monday = new Date(weekStart + "T12:00:00");

    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);

        const dateKey = date.toLocaleDateString("en-CA");
        const dayName = date.toLocaleDateString("en-GB", {
            weekday: "long"
        });
const record = dreamlandData.days[dateKey];
        
const stars = record
    ? record.completed.filter(Boolean).length
    : 0;

const bonus = record ? (record.bonus || 0) : 0;
const dailyEarnings = (stars * 10) + bonus;

const row = document.createElement("p");
row.textContent = `${dayName}: ${stars} stars — ${dailyEarnings}p earned`;

if (bonus > 0) {
    row.textContent += " (includes 10p bonus!)";
}

dailyHistory.appendChild(row);
    }

    const previousWeeks = document.getElementById("previousWeeks");
    previousWeeks.innerHTML = "";

    const weekTotals = {};

Object.keys(dreamlandData.days).forEach(date => {
    const start = getWeekStart(date);

    if (start !== weekStart) {
        const day = dreamlandData.days[date];
        const stars = day.completed.filter(Boolean).length;
        const bonus = day.bonus || 0;

        if (!weekTotals[start]) {
            weekTotals[start] = {
                stars: 0,
                earnings: 0
            };
        }

        weekTotals[start].stars += stars;
        weekTotals[start].earnings += (stars * 10) + bonus;
    }
});

    const oldWeeks = Object.keys(weekTotals).sort().reverse();

    if (oldWeeks.length === 0) {
        previousWeeks.textContent = "No previous weeks recorded yet.";
    } else {
oldWeeks.forEach(start => {
    const stars = weekTotals[start].stars;
    const money = (weekTotals[start].earnings / 100).toFixed(2);

    const row = document.createElement("p");
    row.textContent = `Week starting ${start}: ${stars} stars — £${money}`;
    previousWeeks.appendChild(row);
});
    }
        const paymentHistory = document.getElementById("paymentHistory");
    paymentHistory.innerHTML = "";

    const paymentWeeks = Object.keys(dreamlandData.payments).sort().reverse();

    if (paymentWeeks.length === 0) {
        paymentHistory.textContent = "No payments recorded yet.";
    } else {
        paymentWeeks.forEach(week => {
            const payment = dreamlandData.payments[week];

            const row = document.createElement("p");
            row.textContent =
                `Week starting ${week}: £${payment.amount} — Approved ${payment.approvedOn}`;

            paymentHistory.appendChild(row);
        });
    }
}

approveRewardButton.addEventListener("click", () => {
    const weekStart = getWeekStart(today);
    const weeklyEarnings = getWeeklyStars(weekStart);

    if (dreamlandData.payments[weekStart]) {
        alert("This week's pocket money has already been approved.");
        return;
    }

    if (weeklyEarnings === 0) {
        alert("Megan hasn't earned any stars this week yet!");
        return;
    }

    const amount = (weeklyEarnings / 100).toFixed(2);

    const confirmed = confirm(
        `Approve Megan's pocket money of £${amount}?`
    );

    if (!confirmed) {
        return;
    }

    dreamlandData.payments[weekStart] = {
        stars: weeklyStars,
        amount: amount,
        approvedOn: today
    };

    localStorage.setItem("dreamlandData", JSON.stringify(dreamlandData));

    approvalStatus.textContent =
        `✅ Approved! £${amount} pocket money recorded.`;

    approveRewardButton.disabled = true;

    alert("Megan's pocket money has been recorded!");
});
