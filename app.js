// MEGAN'S DREAMLAND ⭐

// The four bedtime missions
const missions = [
    "👚 Put on pyjamas and brush teeth",
    "📺 Calm time — TV off and quiet activities",
    "📖 Toilet, get into bed and read a book",
    "🌙 Lights out by 20:30"
];

// Find the areas on the webpage
const missionsArea = document.getElementById("missions");
const starsDisplay = document.getElementById("stars");
const countdownDisplay = document.getElementById("countdown");
const parentButton = document.getElementById("parentButton");
const parentArea = document.getElementById("parentArea");
const approveRewardButton = document.getElementById("approveRewardButton");
const approvalStatus = document.getElementById("approvalStatus");
const closeParentButton = document.getElementById("closeParentButton");
const celebration = document.getElementById("celebration");
const celebrationMessage = document.getElementById("celebrationMessage");
const closeCelebrationButton = document.getElementById("closeCelebrationButton");

// Use local calendar dates consistently (YYYY-MM-DD)
function dateKeyFor(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getTodayKey() {
    return dateKeyFor(new Date());
}

// Load saved progress. Existing records are kept as they are.
let dreamlandData;
try {
    dreamlandData = JSON.parse(localStorage.getItem("dreamlandData") || '{"days":{},"payments":{}}');
} catch (error) {
    alert("Dreamland couldn't read its saved progress. Please don't clear your browser data; ask a parent for help.");
    dreamlandData = { days: {}, payments: {} };
}
dreamlandData.days = dreamlandData.days || {};
dreamlandData.payments = dreamlandData.payments || {};

function saveDreamlandData() {
    localStorage.setItem("dreamlandData", JSON.stringify(dreamlandData));
}

function getTodayRecord() {
    const today = getTodayKey();

    if (!dreamlandData.days[today]) {
        dreamlandData.days[today] = {
            completed: [false, false, false, false],
            bonus: 0
        };
    }

    // Safeguard older or incomplete records
    const record = dreamlandData.days[today];
    if (!Array.isArray(record.completed)) {
        record.completed = [false, false, false, false];
    }
    while (record.completed.length < missions.length) {
        record.completed.push(false);
    }
    record.completed = record.completed.slice(0, missions.length);
    record.bonus = record.bonus || 0;
    return record;
}

let completed = getTodayRecord().completed;

function saveProgress() {
    const record = getTodayRecord();
    record.completed = completed.slice();
    record.bonus = completed.every(Boolean) ? 10 : 0;
    saveDreamlandData();
}

function updateStars() {
    const stars = completed.filter(Boolean).length;
    const bonus = stars === missions.length ? 10 : 0;
    const totalMoney = (stars * 10) + bonus;

    let message = `${stars} stars collected — ${stars * 10}p earned!`;
    if (bonus > 0) {
        message += " 🎉 Plus 10p completion bonus!";
    }
    starsDisplay.textContent = `${message} Total: ${totalMoney}p`;
    saveProgress();
}

// Create mission buttons
missions.forEach((mission, index) => {
    const button = document.createElement("button");
    button.className = "mission";
    button.type = "button";

    function updateButton() {
        if (completed[index]) {
            button.classList.add("completed");
            button.textContent = `✨ ${mission} — Done!`;
            button.setAttribute("aria-pressed", "true");
        } else {
            button.classList.remove("completed");
            button.textContent = `⭐ ${mission}`;
            button.setAttribute("aria-pressed", "false");
        }
    }

    updateButton();

    button.addEventListener("click", () => {
        // Refresh the selected day if the page has remained open over midnight
        const currentRecord = getTodayRecord();
        completed = currentRecord.completed;
        completed[index] = !completed[index];
        updateButton();
        updateStars();
    });

    missionsArea.appendChild(button);
});

updateStars();

// Magical bedtime countdown
function updateCountdown() {
    const now = new Date();
    const bedtime = new Date();
    bedtime.setHours(20, 30, 0, 0);

    if (now >= bedtime) {
        countdownDisplay.textContent = "🌙 It's Dreamland time! Sweet dreams, Megan!";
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

// Monday-to-Sunday weeks. No records are deleted when a new week begins.
function getWeekStart(dateString) {
    const date = new Date(`${dateString}T12:00:00`);
    const day = date.getDay();
    date.setDate(date.getDate() + (day === 0 ? -6 : 1 - day));
    return dateKeyFor(date);
}

function getWeekTotals(weekStart) {
    let stars = 0;
    let earnings = 0;
    let bonus = 0;

    Object.keys(dreamlandData.days).forEach(date => {
        if (getWeekStart(date) === weekStart) {
            const day = dreamlandData.days[date];
            const dayStars = Array.isArray(day.completed)
                ? day.completed.filter(Boolean).length
                : 0;
            const dayBonus = Number(day.bonus) || 0;

            stars += dayStars;
            bonus += dayBonus;
            earnings += (dayStars * 10) + dayBonus;
        }
    });

    return { stars, earnings, bonus };
}

function renderParentDashboard() {
    const weekStart = getWeekStart(getTodayKey());
    const totals = getWeekTotals(weekStart);
    const weeklyMoney = (totals.earnings / 100).toFixed(2);
    const payment = dreamlandData.payments[weekStart];

    document.getElementById("weeklyStars").textContent =
        `${totals.stars} stars collected`;
    document.getElementById("weeklyMoney").textContent =
        `£${weeklyMoney} earned`;

    if (payment) {
        approvalStatus.textContent =
            `✅ Approved: £${payment.amount} on ${payment.approvedOn}`;
        approveRewardButton.disabled = true;
    } else {
        approvalStatus.textContent = "This week's reward is awaiting approval.";
        approveRewardButton.disabled = totals.earnings === 0;
    }

    // Daily breakdown for the current Monday-to-Sunday week
    const dailyHistory = document.getElementById("dailyHistory");
    dailyHistory.innerHTML = "";
    const monday = new Date(`${weekStart}T12:00:00`);

    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);
        const dateKey = dateKeyFor(date);
        const dayName = date.toLocaleDateString("en-GB", { weekday: "long" });
        const record = dreamlandData.days[dateKey];
        const stars = record && Array.isArray(record.completed)
            ? record.completed.filter(Boolean).length
            : 0;
        const bonus = record ? (Number(record.bonus) || 0) : 0;
        const earnings = (stars * 10) + bonus;

        const row = document.createElement("p");
        row.textContent = `${dayName}: ${stars} stars — ${earnings}p earned`;
        if (bonus > 0) row.textContent += " (includes 10p bonus!)";
        dailyHistory.appendChild(row);
    }

    // Previous weeks, retaining both star and bonus earnings
    const previousWeeks = document.getElementById("previousWeeks");
    previousWeeks.innerHTML = "";
    const weekStarts = [...new Set(
        Object.keys(dreamlandData.days)
            .map(date => getWeekStart(date))
            .filter(start => start !== weekStart)
    )].sort().reverse();

    if (weekStarts.length === 0) {
        previousWeeks.textContent = "No previous weeks recorded yet.";
    } else {
        weekStarts.forEach(start => {
            const oldTotals = getWeekTotals(start);
            const money = (oldTotals.earnings / 100).toFixed(2);
            const row = document.createElement("p");
            row.textContent = `Week starting ${start}: ${oldTotals.stars} stars — £${money}`;
            previousWeeks.appendChild(row);
        });
    }

    // Approved payments are stored separately and are never recalculated
    const paymentHistory = document.getElementById("paymentHistory");
    paymentHistory.innerHTML = "";
    const paymentWeeks = Object.keys(dreamlandData.payments).sort().reverse();

    if (paymentWeeks.length === 0) {
        paymentHistory.textContent = "No payments recorded yet.";
    } else {
        paymentWeeks.forEach(week => {
            const savedPayment = dreamlandData.payments[week];
            const row = document.createElement("p");
            row.textContent =
                `Week starting ${week}: £${savedPayment.amount} — Approved ${savedPayment.approvedOn}`;
            paymentHistory.appendChild(row);
        });
    }
}

// Parent PIN lock
closeParentButton.addEventListener("click", () => {
    parentArea.style.display = "none";
    parentButton.textContent = "🔐 Parent Area";
});

parentButton.addEventListener("click", () => {
    let savedPin = localStorage.getItem("dreamlandParentPin");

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

    const enteredPin = prompt("🔐 Enter your Parent PIN:");
    if (enteredPin === savedPin) {
        parentArea.style.display = "block";
        parentButton.textContent = "🔓 Parent Area Open";
        renderParentDashboard();
    } else {
        alert("Incorrect PIN. Try again!");
    }
});

// Pocket money approval and celebration
approveRewardButton.addEventListener("click", () => {
    const weekStart = getWeekStart(getTodayKey());
    const totals = getWeekTotals(weekStart);

    if (dreamlandData.payments[weekStart]) {
        alert("This week's pocket money has already been approved.");
        renderParentDashboard();
        return;
    }

    if (totals.earnings === 0) {
        alert("Megan hasn't earned any stars this week yet!");
        return;
    }

    const amount = (totals.earnings / 100).toFixed(2);
    const confirmed = confirm(`Approve Megan's pocket money of £${amount}?`);
    if (!confirmed) return;

    dreamlandData.payments[weekStart] = {
        stars: totals.stars,
        bonus: totals.bonus,
        amount: amount,
        approvedOn: getTodayKey()
    };
    saveDreamlandData();
    renderParentDashboard();

    celebrationMessage.textContent =
        `You've earned £${amount}! Amazing bedtime teamwork, Megan!`;
    celebration.style.display = "flex";
});

closeCelebrationButton.addEventListener("click", () => {
    celebration.style.display = "none";
});
