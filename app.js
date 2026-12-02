import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import firebaseConfig from "./firebase-config.js";

const authOverlay = document.querySelector("#auth-overlay");
const authForm = document.querySelector("#auth-form");
const authError = document.querySelector("#auth-error");
const authTitle = document.querySelector("#auth-title");
const authSubmit = document.querySelector("#auth-submit");
const nameField = document.querySelector("#name-field");
const loginTab = document.querySelector("#login-tab");
const registerTab = document.querySelector("#register-tab");
const employeeAccess = document.querySelector("#employee-access");
const footerEmployeeAccess = document.querySelector("#footer-employee-access");
const publicSite = document.querySelector("#public-site");
const dashboard = document.querySelector("#employee-dashboard");
const dashboardEmail = document.querySelector("#dashboard-email");
const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector(".main-nav");
const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");
const submitButton = authForm.querySelector('button[type="submit"]');

let auth = null;
let registrationMode = false;

document.querySelector("#current-year").textContent = String(new Date().getFullYear());

function showAuthError(message) {
  authError.textContent = message;
  authError.hidden = false;
}

function clearAuthError() {
  authError.textContent = "";
  authError.hidden = true;
}

function openAuth() {
  authOverlay.hidden = false;
  document.body.classList.add("modal-open");
  clearAuthError();
  authForm.elements.email.focus();
}

function closeAuth() {
  authOverlay.hidden = true;
  document.body.classList.remove("modal-open");
}

function setRegistrationMode(enabled) {
  registrationMode = enabled;
  clearAuthError();
  nameField.hidden = !enabled;
  authForm.elements.name.required = enabled;
  authForm.elements.password.autocomplete = enabled ? "new-password" : "current-password";
  loginTab.classList.toggle("active", !enabled);
  registerTab.classList.toggle("active", enabled);
  loginTab.setAttribute("aria-selected", String(!enabled));
  registerTab.setAttribute("aria-selected", String(enabled));
  authTitle.textContent = enabled ? "Create your account." : "Welcome back.";
  authSubmit.innerHTML = enabled ? 'Create account <span aria-hidden="true">→</span>' : 'Sign in <span aria-hidden="true">→</span>';
}

function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.appId &&
      !firebaseConfig.apiKey.startsWith("YOUR_") &&
      !firebaseConfig.projectId.startsWith("YOUR_") &&
      !firebaseConfig.appId.startsWith("YOUR_"),
  );
}

function renderSignedInState(user) {
  publicSite.hidden = Boolean(user);
  dashboard.hidden = !user;
  employeeAccess.textContent = user ? "Sign out" : "Employee login";
  footerEmployeeAccess.textContent = user ? "Sign out" : "Employee access";
  dashboardEmail.textContent = user ? user.email || "" : "";
  if (user) closeAuth();
}

function revealPublicSite() {
  if (!dashboard.hidden) {
    dashboard.hidden = true;
    publicSite.hidden = false;
  }
}

function getAuthErrorMessage(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "An account already uses this email. Try signing in instead.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "That email and password combination was not recognized.";
    case "auth/weak-password":
      return "Choose a stronger password with at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Could not reach Firebase. Check your connection and try again.";
    case "auth/operation-not-allowed":
      return "Email and password sign-in is not enabled for this Firebase project.";
    default:
      console.error("Firebase authentication failed:", error);
      return "Authentication failed. Please try again.";
  }
}

function startFirebase() {
  if (!isFirebaseConfigured()) return;

  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  onAuthStateChanged(auth, renderSignedInState, (error) => {
    console.error("Could not read Firebase authentication state:", error);
    showAuthError("Could not check your sign-in status. Please refresh and try again.");
  });
}

employeeAccess.addEventListener("click", async () => {
  if (!auth) {
    setRegistrationMode(false);
    openAuth();
    return;
  }

  if (!auth.currentUser) {
    setRegistrationMode(false);
    openAuth();
    return;
  }

  try {
    await signOut(auth);
  } catch (error) {
    openAuth();
    showAuthError(getAuthErrorMessage(error));
  }
});

footerEmployeeAccess.addEventListener("click", () => employeeAccess.click());
document.querySelector("#auth-close").addEventListener("click", closeAuth);
authOverlay.addEventListener("click", (event) => {
  if (event.target === authOverlay) closeAuth();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !authOverlay.hidden) closeAuth();
});

loginTab.addEventListener("click", () => setRegistrationMode(false));
registerTab.addEventListener("click", () => setRegistrationMode(true));

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearAuthError();

  if (!auth) {
    showAuthError("Employee access is not configured yet. Add your Firebase web app settings to firebase-config.js.");
    return;
  }

  const email = authForm.elements.email.value.trim();
  const password = authForm.elements.password.value;
  const name = authForm.elements.name.value.trim();
  submitButton.disabled = true;
  authSubmit.textContent = registrationMode ? "Creating account..." : "Signing in...";

  try {
    if (registrationMode) {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
  } catch (error) {
    showAuthError(getAuthErrorMessage(error));
  } finally {
    submitButton.disabled = false;
    authSubmit.innerHTML = registrationMode
      ? 'Create account <span aria-hidden="true">→</span>'
      : 'Sign in <span aria-hidden="true">→</span>';
  }
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(contactForm);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const company = String(formData.get("company") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const subject = `NayakSoftek website enquiry from ${name}`;
  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    company ? `Company: ${company}` : "",
    "",
    message,
  ].filter(Boolean).join("\n");

  contactStatus.textContent = "Opening your email app. Send the prepared message there to complete your enquiry.";
  window.location.href = `mailto:jyotiranjannayak547@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  menuToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
  mainNav.classList.toggle("open", !expanded);
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    revealPublicSite();
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

document.querySelectorAll(".site-header .brand, .footer-brand").forEach((link) => {
  link.addEventListener("click", revealPublicSite);
});
document.querySelector("#show-services").addEventListener("click", revealPublicSite);

startFirebase();
