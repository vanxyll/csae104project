const screens = document.querySelectorAll(".screen");
const navLogin = document.querySelector("#navLogin");
const welcomeText = document.querySelector("#welcomeText");

let currentUser = null;

const getUsers = () => {
  const raw = localStorage.getItem("users");
  return JSON.parse(raw) ?? [];
};

const show = (id) => {
  screens.forEach((s) => {
    s.classList.toggle("hidden", s.id !== id);
  });
};

// Update the nav button and welcome text to match login state
const updateAuthUI = () => {
  if (currentUser) {
    navLogin.textContent = "Log out";
    welcomeText.textContent = `Welcome, ${currentUser.name}!`;
  } else {
    navLogin.textContent = "Log in";
    welcomeText.textContent = "";
  }
};

// Splash -> home after 2 seconds
setTimeout(() => {
  document.querySelector("#splash").classList.add("fade-out");
  setTimeout(() => show("home"), 500); // wait for the fade to finish
}, 2000);

// Navigation between screens
document.addEventListener("click", (e) => {
  const id = e.target.id;

  if (e.target.tagName === "A" && e.target.getAttribute("href") === "#" ) {
    e.preventDefault();
  }

  if (id === "toLogin") show("login");
  if (id === "toRegister") show("register");
  if (id === "toHomeFromLogin" || id === "toHomeFromRegister") show("home");

  if (id === "navLogin") {
    if (currentUser) {
      currentUser = null;
      updateAuthUI();
    } else {
      show("login");
    }
  }
});

// Register
const regForm = document.querySelector("#regForm");
const regMsg = document.querySelector("#regMsg");

regForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = regForm.elements;
  try {
    if (f.password.value.length < 8)
      throw new Error("Password too short");
    if (f.password.value !== f.confirm.value)
      throw new Error("Passwords do not match");

    const email = f.email.value.trim().toLowerCase();
    if (getUsers().some((u) => u.email === email))
      throw new Error("Email already used");

    const users = [...getUsers(), {
      name: f.name.value,
      email,
      password: f.password.value,
    }];
    localStorage.setItem("users", JSON.stringify(users));

    regMsg.textContent = "";
    regForm.reset();
    show("login");
  } catch (error) {
    regMsg.textContent = error.message;
  }
});

// Login
const logForm = document.querySelector("#logForm");
const logMsg = document.querySelector("#logMsg");

logForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = logForm.elements;
  const mail = f.email.value.trim().toLowerCase();
  const user = getUsers().find((u) => u.email === mail);

  if (user?.password === f.password.value) {
    currentUser = user;
    logMsg.textContent = "";
    logForm.reset();
    updateAuthUI();
    show("home");
  } else {
    logMsg.textContent = "Wrong email or password";
  }
});

// Dark mode
const root = document.documentElement;
const darkBtn = document.querySelector("#navdarkMode");

const setTheme = (name) => {
  root.dataset.theme = name;
  darkBtn.textContent = name === "dark" ? "Light Mode" : "Dark Mode";
  localStorage.setItem("theme", name);
};

const systemDark = matchMedia("(prefers-color-scheme: dark)").matches;
setTheme(localStorage.getItem("theme") ?? (systemDark ? "dark" : "light"));

darkBtn.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});