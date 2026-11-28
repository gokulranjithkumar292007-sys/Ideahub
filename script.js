// ================= DATA =================
const STORAGE_KEY = "ideahub_data_v1";
const LIKED_KEY   = "ideahub_liked_v1";
const CATEGORIES  = ["All", "Technology", "Health", "Education", "Environment", "Business", "Social Impact"];

const SAMPLE_IDEAS = [
    {
        id: 1, title: "Smart Attendance using Face Recognition", author: "Gokul Ranjitkumar",
        category: "Technology",
        desc: "A camera-based system that marks student attendance automatically using face recognition, removing manual roll calls and saving class time. Reports can be exported for each subject.",
        link: "", skills: ["Python", "OpenCV", "UI design"], likes: 12, collabs: 3,
        feedback: [{ name: "Divya", text: "Great idea! Think about privacy and consent for storing face data.", date: "2026-11-02" }]
    },
    {
        id: 2, title: "Campus Waste Segregation Tracker", author: "Gokul Ranjitkumar",
        category: "Environment",
        desc: "A simple app where students log recycling activity and earn points. Departments compete on a leaderboard to encourage cleaner campuses.",
        link: "", skills: ["JavaScript", "Database"], likes: 8, collabs: 2, feedback: []
    },
    {
        id: 3, title: "Peer Doubt-Solving Network", author: "Gokul Ranjitkumar",
        category: "Education",
        desc: "Students post subject doubts and senior students or toppers answer them. Answers are rated, so the best explanations rise to the top.",
        link: "", skills: ["Java", "Spring Boot", "HTML/CSS"], likes: 15, collabs: 4,
        feedback: [{ name: "Karthik", text: "Add a tagging system so doubts can be searched by subject.", date: "2026-11-10" }]
    },
    {
        id: 4, title: "Student Mental Wellness Check-in App", author: "Gokul Ranjitkumar",
        category: "Health",
        desc: "A private app where students log their daily mood in under 10 seconds. It shows weekly trends and suggests simple relaxation exercises, with a one-tap link to the campus counselling cell when someone needs support.",
        link: "", skills: ["React", "UI design", "Firebase"], likes: 18, collabs: 5,
        feedback: [{ name: "Naveen", text: "Keep all data private and anonymous. Students will only use it if they trust it.", date: "2026-11-12" }]
    },
    {
        id: 6, title: "Campus Marketplace for Used Books", author: "Gokul Ranjitkumar",
        category: "Business",
        desc: "A student-only marketplace to buy and sell second-hand textbooks, lab coats and calculators within the campus. Sellers set their own price and buyers can chat before meeting on campus.",
        link: "", skills: ["Java", "MySQL", "HTML/CSS"], likes: 14, collabs: 4,
        feedback: [{ name: "Divya", text: "Add a rating for sellers so buyers know who to trust.", date: "2026-11-15" }]
    },
    {
        id: 7, title: "Student Freelance Hub", author: "Gokul Ranjitkumar",
        category: "Business",
        desc: "A platform where students offer small paid services such as poster design, resume writing, tutoring and simple websites. Local shops and startups can post tasks and hire students directly.",
        link: "", skills: ["Spring Boot", "UI design", "Payments"], likes: 9, collabs: 2, feedback: []
    },
    {
        id: 8, title: "Surplus Food Sharing Network", author: "Gokul Ranjitkumar",
        category: "Social Impact",
        desc: "Hostel mess halls, canteens and events often have leftover food. This app alerts nearby NGOs and volunteers so the food can be collected and given to people in need before it goes to waste.",
        link: "", skills: ["Maps API", "JavaScript", "Notifications"], likes: 21, collabs: 6,
        feedback: [{ name: "Meena", text: "Include food safety timings, for example how long the food stays safe to eat.", date: "2026-11-18" }]
    },
    {
        id: 9, title: "Village Digital Literacy Drive", author: "Gokul Ranjitkumar",
        category: "Social Impact",
        desc: "Students visit nearby villages on weekends to teach basic phone and internet skills such as online payments, government portals and spotting fake messages. The platform tracks sessions and volunteers.",
        link: "", skills: ["Teaching", "Content writing", "Web development"], likes: 16, collabs: 5, feedback: []
    }
];

let ideas = loadIdeas();
let liked = loadLiked();
let activeCat = "All";
let query = "";

function loadIdeas() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
    } catch (e) {}
    return JSON.parse(JSON.stringify(SAMPLE_IDEAS));
}
function loadLiked() {
    try { return JSON.parse(localStorage.getItem(LIKED_KEY)) || []; }
    catch (e) { return []; }
}
function save() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
        localStorage.setItem(LIKED_KEY, JSON.stringify(liked));
    } catch (e) { /* ignore */ }
}
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function showToast(text) {
    const t = document.getElementById("toast");
    t.textContent = text;
    t.classList.remove("hidden");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => t.classList.add("hidden"), 2600);
}

function isValidUrl(value) {
    try {
        const u = new URL(value);
        return u.protocol === "http:" || u.protocol === "https:";
    } catch (e) { return false; }
}

function setErr(id, text) {
    document.getElementById(id).textContent = text;
    return text === "";
}

function today() { return new Date().toISOString().slice(0, 10); 

}
function renderStats() {
    document.getElementById("statIdeas").textContent = ideas.length;
    document.getElementById("statFeedback").textContent =
        ideas.reduce((sum, i) => sum + i.feedback.length, 0);
    document.getElementById("statCollabs").textContent =
        ideas.reduce((sum, i) => sum + i.collabs, 0);
}
function renderChips() {
    const box = document.getElementById("chips");
    box.textContent = "";
    CATEGORIES.forEach(cat => {
        const b = el("button", "chip" + (cat === activeCat ? " active" : ""), cat);
        b.type = "button";
        b.addEventListener("click", () => { activeCat = cat; renderChips(); renderIdeas(); });
        box.appendChild(b);
    });
}
function renderIdeas() {
    const grid = document.getElementById("ideaGrid");
    grid.textContent = "";

    const q = query.toLowerCase();
    const list = ideas.filter(i => {
        const catOk = activeCat === "All" || i.category === activeCat;
        const text = (i.title + " " + i.desc + " " + i.skills.join(" ") + " " + i.author).toLowerCase();
        return catOk && text.includes(q);
    });

    document.getElementById("emptyMsg").classList.toggle("hidden", list.length > 0);

    list.slice().reverse().forEach(idea => {
        const card = el("div", "card");
        card.appendChild(el("span", "badge", idea.category));
        card.appendChild(el("h3", "", idea.title));
        card.appendChild(el("p", "desc", idea.desc));
        card.appendChild(el("div", "author", "by " + idea.author));

        const foot = el("div", "card-foot");
        const stats = el("div", "card-stats");

        const likeBtn = el("button", "like-btn" + (liked.includes(idea.id) ? " liked" : ""),
            (liked.includes(idea.id) ? "♥ " : "♡ ") + idea.likes);
        likeBtn.type = "button";
        likeBtn.addEventListener("click", () => toggleLike(idea.id));

        stats.appendChild(likeBtn);
        stats.appendChild(el("span", "count", "💬 " + idea.feedback.length));
        foot.appendChild(stats);

        const view = el("button", "btn btn-outline btn-sm", "View");
        view.type = "button";
        view.addEventListener("click", () => openIdea(idea.id));
        foot.appendChild(view);

        card.appendChild(foot);
        grid.appendChild(card);
    });
}

function toggleLike(id) {
    const idea = ideas.find(i => i.id === id);
    if (liked.includes(id)) {
        liked = liked.filter(x => x !== id);
        idea.likes--;
    } else {
        liked.push(id);
        idea.likes++;
    }
    save();
    renderIdeas();
    if (currentId === id) renderModal(id);
}
let currentId = null;

function openIdea(id) {
    currentId = id;
    renderModal(id);
    document.getElementById("modal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
}

function closeModal() {
    currentId = null;
    document.getElementById("modal").classList.add("hidden");
    document.body.style.overflow = "";
}

function renderModal(id) {
    const idea = ideas.find(i => i.id === id);
    const body = document.getElementById("modalBody");
    body.textContent = "";

    body.appendChild(el("span", "badge", idea.category));
    body.appendChild(el("h3", "", idea.title));
    body.appendChild(el("div", "meta", "Shared by " + idea.author));
    body.appendChild(el("p", "full-desc", idea.desc));

    if (idea.skills.length) {
        body.appendChild(el("h4", "", "Skills needed"));
        const tags = el("div", "tags");
        idea.skills.forEach(s => tags.appendChild(el("span", "tag", s)));
        body.appendChild(tags);
    }

    const actions = el("div", "modal-actions");

    const collab = el("button", "btn btn-primary btn-sm", "🤝 Request to collaborate (" + idea.collabs + ")");
    collab.type = "button";
    collab.addEventListener("click", () => {
        idea.collabs++;
        save(); renderStats(); renderModal(id);
        showToast("Collaboration request sent!");
    });
    actions.appendChild(collab);

    if (idea.link && isValidUrl(idea.link)) {
        const proto = el("a", "btn btn-outline btn-sm", "View prototype ↗");
        proto.href = idea.link;
        proto.target = "_blank";
        proto.rel = "noopener noreferrer";
        actions.appendChild(proto);
    }
    body.appendChild(actions);

    body.appendChild(el("h4", "", "Feedback (" + idea.feedback.length + ")"));
    if (idea.feedback.length === 0) {
        body.appendChild(el("p", "muted", "No feedback yet. Be the first to comment."));
    }
    idea.feedback.forEach(f => {
        const item = el("div", "feedback-item");
        const head = el("div");
        head.appendChild(el("b", "", f.name));
        head.appendChild(el("small", "", f.date));
        item.appendChild(head);
        item.appendChild(el("p", "", f.text));
        body.appendChild(item);
    });
    const form = el("form", "fb-form");
    const nameIn = el("input"); nameIn.placeholder = "Your name";
    const textIn = el("textarea"); textIn.rows = 3; textIn.placeholder = "Write your feedback...";
    const err = el("span", "err");
    const send = el("button", "btn btn-primary btn-sm", "Post feedback");
    send.type = "submit";
    form.append(nameIn, textIn, err, send);

    form.addEventListener("submit", e => {
        e.preventDefault();
        const name = nameIn.value.trim();
        const text = textIn.value.trim();
        if (name === "" || text.length < 5) {
            err.textContent = "Enter your name and a feedback of at least 5 characters.";
            return;
        }
        idea.feedback.push({ name, text, date: today() });
        save(); renderStats(); renderIdeas(); renderModal(id);
        showToast("Feedback posted!");
    });
    body.appendChild(form);
}

document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("modal").addEventListener("click", e => {
    if (e.target.id === "modal") closeModal();
});
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
document.getElementById("searchBox").addEventListener("input", e => {
    query = e.target.value.trim();
    renderIdeas();
});
document.getElementById("ideaForm").addEventListener("submit", e => {
    e.preventDefault();

    const title    = document.getElementById("title").value.trim();
    const author   = document.getElementById("author").value.trim();
    const category = document.getElementById("category").value;
    const link     = document.getElementById("link").value.trim();
    const desc     = document.getElementById("desc").value.trim();
    const skills   = document.getElementById("skills").value
                        .split(",").map(s => s.trim()).filter(Boolean).slice(0, 8);

    let ok = true;
    ok = setErr("e_title",    title.length >= 5 ? "" : "Title must be at least 5 characters") && ok;
    ok = setErr("e_author",   author === "" ? "Enter your name" : "") && ok;
    ok = setErr("e_category", category === "" ? "Select a category" : "") && ok;
    ok = setErr("e_link",     (link === "" || isValidUrl(link)) ? "" : "Enter a valid link starting with http:// or https://") && ok;
    ok = setErr("e_desc",     desc.length >= 30 ? "" : "Description must be at least 30 characters") && ok;

    if (!ok) return;

    ideas.push({
        id: Date.now(), title, author, category, desc, link, skills,
        likes: 0, collabs: 0, feedback: []
    });
    save();

    e.target.reset();
    activeCat = "All"; query = "";
    document.getElementById("searchBox").value = "";
    renderChips(); renderIdeas(); renderStats();
    showToast("Your idea has been published!");
    document.getElementById("explore").scrollIntoView();
});
renderChips();
renderIdeas();
renderStats();