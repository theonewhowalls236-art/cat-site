const settingsKey = "catParadiseAccessibility";
const textSizeSelect = document.getElementById("text-size");
const settingStatus = document.getElementById("settings-status");
const settings = {
    theme: "light",
    textSize: "normal",
    highContrast: false,
    dyslexiaFont: false,
    underlineLinks: false,
    increasedSpacing: false,
    reducedMotion: false,
    readingGuide: false
};

try {
    const savedSettings = window.localStorage.getItem(settingsKey);
    if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);
        if (["light", "dark"].includes(parsedSettings.theme)) {
            settings.theme = parsedSettings.theme;
        }
        if (["normal", "large", "larger"].includes(parsedSettings.textSize)) {
            settings.textSize = parsedSettings.textSize;
        }
        for (const key of Object.keys(settings)) {
            if (key !== "theme" && key !== "textSize" && typeof parsedSettings[key] === "boolean") {
                settings[key] = parsedSettings[key];
            }
        }
    }
} catch (error) {
    settingStatus.textContent = "Saved settings could not be loaded in this browser.";
    console.error("Could not load saved accessibility settings.", error);
}

function applySettings() {
    const root = document.documentElement;
    root.setAttribute("data-theme", settings.theme);
    const attributes = {
        "data-large-text": settings.textSize === "large",
        "data-larger-text": settings.textSize === "larger",
        "data-high-contrast": settings.highContrast,
        "data-dyslexia-font": settings.dyslexiaFont,
        "data-underline-links": settings.underlineLinks,
        "data-increased-spacing": settings.increasedSpacing,
        "data-reduced-motion": settings.reducedMotion,
        "data-reading-guide": settings.readingGuide
    };

    for (const [attribute, enabled] of Object.entries(attributes)) {
        if (enabled) {
            root.setAttribute(attribute, "true");
        } else {
            root.removeAttribute(attribute);
        }
    }

    document.querySelector(".theme-toggle").setAttribute("aria-pressed", String(settings.theme === "dark"));
    textSizeSelect.value = settings.textSize;
    document.getElementById("high-contrast").checked = settings.highContrast;
    document.getElementById("dyslexia-font").checked = settings.dyslexiaFont;
    document.getElementById("underline-links").checked = settings.underlineLinks;
    document.getElementById("increased-spacing").checked = settings.increasedSpacing;
    document.getElementById("reduced-motion").checked = settings.reducedMotion;
    document.getElementById("reading-guide-toggle").checked = settings.readingGuide;
}

function saveSettings() {
    try {
        window.localStorage.setItem(settingsKey, JSON.stringify(settings));
        settingStatus.textContent = "";
    } catch (error) {
        settingStatus.textContent = "Settings are active, but could not be saved for other pages.";
        console.error("Could not save accessibility settings.", error);
    }
}

function updateSetting(key, value) {
    settings[key] = value;
    applySettings();
    saveSettings();
}

const panels = [
    {
        toggle: document.querySelector(".accessibility-toggle"),
        panel: document.getElementById("accessibility-panel")
    },
    {
        toggle: document.querySelector(".music-toggle"),
        panel: document.getElementById("music-panel")
    }
];

for (const current of panels) {
    current.toggle.addEventListener("click", function () {
        const shouldOpen = current.panel.hidden;
        for (const item of panels) {
            item.panel.hidden = true;
            item.toggle.setAttribute("aria-expanded", "false");
        }
        current.panel.hidden = !shouldOpen;
        current.toggle.setAttribute("aria-expanded", String(shouldOpen));
    });
}

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        const openPanel = panels.find(function (item) {
            return !item.panel.hidden;
        });
        if (openPanel) {
            openPanel.panel.hidden = true;
            openPanel.toggle.setAttribute("aria-expanded", "false");
            openPanel.toggle.focus();
        }
    }
});

document.querySelector(".theme-toggle").addEventListener("click", function () {
    updateSetting("theme", settings.theme === "dark" ? "light" : "dark");
});

textSizeSelect.addEventListener("change", function () {
    updateSetting("textSize", textSizeSelect.value);
});

const settingControls = {
    "high-contrast": "highContrast",
    "dyslexia-font": "dyslexiaFont",
    "underline-links": "underlineLinks",
    "increased-spacing": "increasedSpacing",
    "reduced-motion": "reducedMotion",
    "reading-guide-toggle": "readingGuide"
};

for (const [controlId, settingKey] of Object.entries(settingControls)) {
    document.getElementById(controlId).addEventListener("change", function (event) {
        updateSetting(settingKey, event.currentTarget.checked);
    });
}

document.getElementById("reset-settings").addEventListener("click", function () {
    settings.theme = "light";
    settings.textSize = "normal";
    for (const key of Object.keys(settings)) {
        if (key !== "theme" && key !== "textSize") {
            settings[key] = false;
        }
    }
    applySettings();
    try {
        window.localStorage.removeItem(settingsKey);
        settingStatus.textContent = "Accessibility settings have been reset.";
    } catch (error) {
        settingStatus.textContent = "Settings are reset for this page, but could not be saved.";
        console.error("Could not reset saved accessibility settings.", error);
    }
});

const readingGuide = document.querySelector(".reading-guide");
document.addEventListener("pointermove", function (event) {
    if (settings.readingGuide) {
        readingGuide.style.top = Math.max(0, event.clientY - 24) + "px";
    }
});

const musicInput = document.getElementById("music-file");
const musicPlayer = document.getElementById("custom-music");
const musicStatus = document.getElementById("music-status");
const removeMusicButton = document.getElementById("remove-music");
const musicVolume = document.getElementById("music-volume");
const musicVolumeValue = document.getElementById("music-volume-value");
let musicObjectUrl = null;

musicPlayer.volume = Number(musicVolume.value);
musicVolume.addEventListener("input", function () {
    const volume = Number(musicVolume.value);
    const percentage = Math.round(volume * 100) + "%";
    musicPlayer.volume = volume;
    musicVolumeValue.value = percentage;
    musicVolumeValue.textContent = percentage;
});

musicInput.addEventListener("change", function () {
    const file = musicInput.files[0];
    if (!file) {
        return;
    }
    if (file.type && !file.type.startsWith("audio/")) {
        musicInput.value = "";
        musicStatus.textContent = "Choose an audio file to play music.";
        return;
    }

    if (musicObjectUrl) {
        URL.revokeObjectURL(musicObjectUrl);
    }
    musicObjectUrl = URL.createObjectURL(file);
    musicPlayer.src = musicObjectUrl;
    musicPlayer.hidden = false;
    removeMusicButton.hidden = false;
    musicStatus.textContent = file.name + " is ready. Press Play when you want to listen.";
});

removeMusicButton.addEventListener("click", function () {
    musicPlayer.pause();
    musicPlayer.removeAttribute("src");
    musicPlayer.load();
    musicPlayer.hidden = true;
    removeMusicButton.hidden = true;
    musicInput.value = "";
    musicStatus.textContent = "Custom music removed.";
    if (musicObjectUrl) {
        URL.revokeObjectURL(musicObjectUrl);
        musicObjectUrl = null;
    }
});

musicPlayer.addEventListener("error", function () {
    musicStatus.textContent = "This audio file could not be played. Try a common format such as MP3 or WAV.";
});

applySettings();
