const modal = document.getElementById("pricingModal");
const agentMenu = document.getElementById("agentMenu");
const agentSelect = document.getElementById("agentSelect");
const chatMessages = document.getElementById("chatMessages");
const argonInput = document.getElementById("argonInput");
const argonSend = document.getElementById("argonSend");
const toast = document.getElementById("toast");

let activePlan = "Basic";
let promptsUsed = 3;
let currentPlatform = "Instagram";
let toastTimer;

const planDetails = {
  Basic: { cost: "Free", description: "Free · Friendly quick tips", prompts: "3 prompts left" },
  Growth: { cost: "₹199", description: "₹199 / month · Personal plans", prompts: "100 prompts / month" },
  Pro: { cost: "₹499", description: "₹499 / month · Deep strategy", prompts: "Unlimited prompts*" },
};

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 3200);
}

function openPricing() {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.getElementById("closePricing").focus();
}

function closePricing() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll("[data-open-pricing]").forEach((button) => {
  button.addEventListener("click", openPricing);
});
document.getElementById("closePricing").addEventListener("click", closePricing);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closePricing();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closePricing();
    agentMenu.classList.remove("open");
    agentSelect.setAttribute("aria-expanded", "false");
    document.getElementById("sidebar").classList.remove("open");
  }
});

function setPlan(plan) {
  activePlan = plan;
  const detail = planDetails[plan];
  document.getElementById("planName").textContent = `Argon ${plan === "Basic" ? "Starter" : plan}`;
  document.getElementById("sidebarPlan").textContent = plan === "Basic" ? "FREE" : "ACTIVE";
  document.getElementById("selectedAgent").textContent = `Argon ${plan}`;
  document.getElementById("selectedAgentDesc").textContent = detail.description;
  document.querySelector(".composer-bottom span").textContent = plan === "Basic"
    ? `${Math.max(0, 5 - promptsUsed)} prompts left on Basic`
    : detail.prompts;
  document.querySelector(".usage-track span").style.width = plan === "Basic"
    ? `${Math.min(promptsUsed / 5 * 100, 100)}%`
    : "100%";
  document.querySelectorAll(".agent-option").forEach((option) => {
    const selected = option.dataset.agent === plan;
    option.classList.toggle("active", selected);
    option.querySelector(".current-label")?.remove();
    if (selected) {
      const current = document.createElement("span");
      current.className = "current-label";
      current.textContent = "CURRENT";
      option.appendChild(current);
    }
  });
  closePricing();
  agentMenu.classList.remove("open");
  agentSelect.setAttribute("aria-expanded", "false");
  showToast(plan === "Basic"
    ? "Argon Basic selected. Your free prompts are ready."
    : `Argon ${plan} preview selected. Checkout isn't connected in this demo.`);
}

document.querySelectorAll(".price-choose").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.classList.contains("current-plan")) {
      closePricing();
      return;
    }
    setPlan(button.dataset.plan);
  });
});

agentSelect.addEventListener("click", () => {
  const open = agentMenu.classList.toggle("open");
  agentSelect.setAttribute("aria-expanded", String(open));
});
document.querySelectorAll(".agent-option").forEach((option) => {
  option.addEventListener("click", () => {
    const plan = option.dataset.agent;
    if (plan !== "Basic") {
      agentMenu.classList.remove("open");
      agentSelect.setAttribute("aria-expanded", "false");
      openPricing();
      return;
    }
    setPlan("Basic");
  });
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".agent-select-wrap")) {
    agentMenu.classList.remove("open");
    agentSelect.setAttribute("aria-expanded", "false");
  }
});

document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});
document.querySelectorAll("[data-view-link]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.viewLink));
});
function setView(view) {
  document.querySelectorAll(".nav-link").forEach((item) => {
    item.classList.toggle("active", item.dataset.view === view);
  });
  document.getElementById("pageTitle").textContent = view;
  if (view === "Argon AI") {
    document.getElementById("argonPanel").scrollIntoView({ behavior: "smooth", block: "center" });
    argonInput.focus({ preventScroll: true });
  } else if (view === "Content ideas") {
    document.querySelector(".idea-grid").scrollIntoView({ behavior: "smooth", block: "center" });
  } else if (view === "Growth tips") {
    document.querySelector(".tips-heading").scrollIntoView({ behavior: "smooth", block: "center" });
  } else {
    document.getElementById("content").scrollTo({ top: 0, behavior: "smooth" });
  }
  document.getElementById("sidebar").classList.remove("open");
}

document.querySelectorAll(".channel-link").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".channel-link").forEach((item) => item.classList.remove("selected"));
    button.classList.add("selected");
    currentPlatform = button.dataset.platform;
    document.getElementById("contextPlatform").textContent = currentPlatform;
    showToast(`${currentPlatform} selected. Metrics shown are sample data; no account is connected.`);
  });
});
document.getElementById("changePlatform").addEventListener("click", () => {
  const channels = [...document.querySelectorAll(".channel-link")];
  const currentIndex = channels.findIndex((channel) => channel.dataset.platform === currentPlatform);
  channels[(currentIndex + 1) % channels.length].click();
});

document.querySelectorAll(".idea-save").forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.toggle("saved");
    button.textContent = button.classList.contains("saved") ? "♥" : "♡";
    showToast(button.classList.contains("saved") ? "Idea saved to your collection." : "Idea removed from your collection.");
  });
});

function addChatLine(className, text) {
  const wrapper = document.createElement("div");
  wrapper.className = className;
  if (className === "user-line") {
    const bubble = document.createElement("div");
    bubble.className = "user-bubble";
    bubble.textContent = text;
    wrapper.appendChild(bubble);
    chatMessages.appendChild(wrapper);
  } else {
    const mark = document.createElement("span");
    mark.className = "mini-argon";
    mark.textContent = "✳";
    const bubble = document.createElement("div");
    bubble.className = "bubble agent-bubble";
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    bubble.appendChild(paragraph);
    wrapper.append(mark, bubble);
    chatMessages.appendChild(wrapper);
  }
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function buildReply(prompt, plan) {
  const text = prompt.toLowerCase();
  const channel = currentPlatform;
  if (text.includes("idea") || text.includes("this week")) {
    const ideas = {
      Basic: `Here are 3 ${channel} ideas to try this week:\n\n1. A quick “3 things I learned” post from your niche.\n2. A behind-the-scenes look at how you make something.\n3. Answer one question you hear all the time.\n\nPick the one that feels easiest to make today.`,
      Growth: `A mini-series could give your ${channel} audience a reason to come back:\n\n1. “One small thing I wish I knew” — open with a specific, surprising lesson.\n2. Show the real process behind your work, including one imperfect moment.\n3. Turn a common audience question into a short, saveable how-to.\n\nTry posting the first idea around 6–8 pm, then use its comments to shape part two. Keep the opening visual clear in the first two seconds.`,
      Pro: `Here's a three-post ${channel} sequence designed around saves and replies:\n\nMON · “The beginner mistake I made for too long” — open with the mistake on screen, then give one fix.\nWED · A 3-step visual walkthrough addressing that same problem. End with a simple save prompt.\nFRI · Reply to a real audience question with a short follow-up and a specific example.\n\nKeep the visual style consistent across the series; compare saves per reach and meaningful replies after each post. Use those signals to choose next week's topic.`,
    };
    return ideas[plan];
  }
  if (text.includes("save")) {
    return plan === "Basic"
      ? `For more saves on ${channel}, make your next post useful enough to revisit: try a short checklist, a step-by-step, or a clear before-and-after. Put the value in the opening, and use a gentle “save this for later” only when it fits.`
      : `To earn more saves on ${channel}, make the post a reference, not just a moment: a concise checklist, a repeatable workflow, or a before/after with the steps included. Put the practical payoff in the first frame, use readable on-screen text, and keep each slide or beat to one idea. Track saves per reach against your recent posts, then repeat the format—not just the topic—that performs best.`;
  }
  if (text.includes("hook")) {
    return plan === "Basic"
      ? `Try opening with a specific curiosity gap: “I changed one small thing in my routine—and here's what happened.” Swap in a real detail from your experience so it sounds like you.`
      : `A stronger ${channel} hook pairs a concrete moment with a clear payoff. Try: “I spent [time] getting [thing] wrong—here's the one change that helped.” Show the result in the first frame, then promise just one useful takeaway. Replace the brackets with a true detail from your experience.`;
  }
  return plan === "Basic"
    ? `A helpful starting point for ${channel}: choose one specific audience question, share one useful answer in your own voice, and invite a genuine reply. What niche or topic should I tailor this to?`
    : `Let's make this practical for ${channel}. Start with one audience goal, one repeatable content format, and one signal to watch (saves, shares, or thoughtful replies). Tell me your niche and what you're trying to improve, and I'll shape a focused plan around it.`;
}

function sendToArgon(rawText) {
  const prompt = rawText.trim();
  if (!prompt) return;
  if (activePlan === "Basic" && promptsUsed >= 5) {
    openPricing();
    showToast("You've used this month's free prompts. Pick a plan for more.");
    return;
  }
  if (activePlan === "Basic") {
    promptsUsed += 1;
    document.getElementById("usageCount").textContent = String(promptsUsed);
    document.querySelector(".composer-bottom span").textContent = `${5 - promptsUsed} prompts left on Basic`;
    document.querySelector(".usage-track span").style.width = `${promptsUsed / 5 * 100}%`;
  }
  addChatLine("user-line", prompt);
  argonInput.value = "";
  resizeChatInput();
  argonSend.disabled = true;

  const loading = document.createElement("div");
  loading.className = "agent-response";
  loading.innerHTML = '<span class="mini-argon">✳</span><div class="bubble agent-bubble typing-dots">Argon is thinking...</div>';
  chatMessages.appendChild(loading);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  window.setTimeout(() => {
    loading.remove();
    addChatLine("agent-response", buildReply(prompt, activePlan));
  }, 500);
}

document.getElementById("argonForm").addEventListener("submit", (event) => {
  event.preventDefault();
  sendToArgon(argonInput.value);
});
argonInput.addEventListener("input", () => {
  resizeChatInput();
  argonSend.disabled = !argonInput.value.trim();
});
argonInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    if (argonInput.value.trim()) document.getElementById("argonForm").requestSubmit();
  }
});
function resizeChatInput() {
  argonInput.style.height = "auto";
  argonInput.style.height = `${Math.min(argonInput.scrollHeight, 90)}px`;
}
document.querySelectorAll(".quick-prompts button").forEach((button) => {
  button.addEventListener("click", () => sendToArgon(button.dataset.prompt));
});
document.getElementById("openArgon").addEventListener("click", () => {
  document.getElementById("argonPanel").scrollIntoView({ behavior: "smooth", block: "center" });
  argonInput.focus({ preventScroll: true });
});
document.getElementById("mobileMenu").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});
