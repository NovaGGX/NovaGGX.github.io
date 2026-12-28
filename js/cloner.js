// ==========================================
// 1. TIP ADVISORY
// ==========================================
function alertthing() {
    const localStorageKey4 = 'tipadvisoryShown_v2_2_0';
    if (localStorage.getItem(localStorageKey4) === null) {
        alert("If studentkeeper is blocking this webpage, turn off your internet, then paste back the link. It should say studentkeeper blocked it. If so, turn on internet and enter link again to bypass!");
        localStorage.setItem(localStorageKey4, 'true');
    }
}

// ==========================================
// 2. UI HELPERS (CLOAKING ELEMENT)
// ==========================================
function ensureCloakExists() {
    let cloakElement = document.getElementById('CloakingAlert');
    const savedState = localStorage.getItem('aboutBlankPopupState');

    // Only create if enabled and not already in about:blank
    if (window.location.href !== 'about:blank' && savedState === 'true') {
        if (!cloakElement) {
            console.log("Cloak element missing, recreating...");

            // --- Theme Logic (colors copied from the site stylesheet) ---
            const theme = localStorage.getItem('theme') || 'dark';
            const isDark = theme === 'dark';

            const bgColor = isDark ? '#0a0b1a' : '#e8ecf1';
            const primary = isDark ? '#7c5ce7' : '#5b6ef5';
            const primaryLight = isDark ? '#a78bfa' : '#8b9cf7';

            cloakElement = document.createElement('div');
            cloakElement.id = 'CloakingAlert';

            cloakElement.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: ${bgColor}; z-index: 20000;
                display: flex; flex-direction: column; justify-content: center; align-items: center;
                color: ${primary}; font-size: 1.2em; font-weight: bold;
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                animation: cloakFadeIn 0.5s ease-out;
            `;

            // Recreate Inner HTML (Loader + Text)
            cloakElement.innerHTML = `
                <div class="cloak-loader" style="
                    width: 50px; height: 50px;
                    box-sizing: border-box;
                    border: 5px solid ${primaryLight};
                    border-top-color: ${primary};
                    border-radius: 50%;
                    margin-bottom: 20px;
                    animation: cloakSpin 1s linear infinite, cloakPulse 2s ease-in-out infinite;
                "></div>
                <div>Cloaking Window...</div>
            `;

            // Inject Keyframes
            if (!document.getElementById('dynamic-spin-style')) {
                const styleSheet = document.createElement("style");
                styleSheet.id = 'dynamic-spin-style';
                styleSheet.textContent = `
                    @keyframes cloakSpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                    @keyframes cloakPulse { 0%, 100% { opacity: 0.7; } 50% { opacity: 1; } }
                    @keyframes cloakFadeIn { 0% { opacity: 0; transform: scale(0.96); } 100% { opacity: 1; transform: scale(1); } }
                `;
                document.head.appendChild(styleSheet);
            }

            if (document.body) {
                document.body.appendChild(cloakElement);
            }
        }
    }
}

// ==========================================
// 3. CORE CLONING LOGIC
// ==========================================

// --- NEW HELPER: Platform Detection & Multi-Link Selection ---
function getPlatformLink() {
    const ua = navigator.userAgent;
    const platform = navigator.platform ? navigator.platform.toLowerCase() : "";
    
    // Lists of fake paths for each platform to cloak better!
    const windowsLinks = [
        "ms-settings:windowsupdate",
        "ms-settings:display",
        "ms-paint:",
        "ms-calculator:",
        "ms-settings:privacy"
    ];

    const chromeOSLinks = [
        "chrome://os-settings",
        "chrome://file-manager",
        "chrome://diagnostics",
        "chrome://camera-app",
        "chrome://terminal"
    ];

    const macLinks = [
        "x-apple.systempreferences:com.apple.preference.security",
        "x-apple.systempreferences:com.apple.preference.displays",
        "file:///System/Applications/Calculator.app",
        "file:///System/Applications/Notes.app"
    ];

    // Detect Platform and assign list
    let selectedList = [];

    if (ua.indexOf("CrOS") !== -1) {
        // ChromeOS
        selectedList = chromeOSLinks;
    } else if (ua.indexOf("Win") !== -1 || platform.includes("win")) {
        // Windows
        selectedList = windowsLinks;
    } else if (ua.indexOf("Mac") !== -1 || platform.includes("mac")) {
        // MacOS
        selectedList = macLinks;
    } else {
        // Linux / Fallback
        selectedList = ["pages", "loader", "auth"];
    }

    // Pick a random link from the selected list
    return selectedList[Math.floor(Math.random() * selectedList.length)];
}

function executeCloningLogic() {
    // Ensure the element exists before running logic (redundancy for retry clicks)
    ensureCloakExists();

    let cloakElement = document.getElementById('CloakingAlert');
    const savedState = localStorage.getItem('aboutBlankPopupState');

    // Only attempt cloning if enabled and not already in about:blank
    if (window.location.href !== 'about:blank' && savedState === 'true') {

        // --- UPDATED: Get dynamic platform link ---
        const fakeInternalLink = getPlatformLink();
        
        // Open window with the realistic hash
        const newWindow = window.open(`about:blank#${fakeInternalLink}`, '_blank');
        
        if (newWindow) {
            // --- SUCCESS ---

            // 1. Remove this script so it doesn't loop in the new tab
            const scriptElement = document.getElementById('cloning-script');
            if (scriptElement) scriptElement.remove();

            // 2. Remove the cloak from the DOM to be copied
            if (cloakElement) cloakElement.remove();

            // 3. Clone HTML
            const currentHtml = document.documentElement.outerHTML;

            // 4. Write to new window
            newWindow.document.write(currentHtml);
            newWindow.document.close();

            // 5. Redirect original tab
            const savedLink = localStorage.getItem('LINKTAB_KEY');
            window.location.replace(savedLink ? savedLink : 'https://google.com/');

        } else {
            // --- FAILURE (Popup Blocked) ---

            // Update the CloakingAlert text to warn the user.
            if (cloakElement) {
                // Ensure it is visible
                cloakElement.style.display = 'flex';

                const textDiv = cloakElement.querySelector('div:last-child');
                const loaderdiv = cloakElement.querySelector('.cloak-loader');

                if (textDiv) {
                    textDiv.innerText = "Popups Blocked! Please Enable Popups in Order to Cloak Window. \n(Click to dismiss/retry)";
                    textDiv.style.color = "#e74c3c"; // Red color for error
                    textDiv.style.textAlign = "center";
                }

                if (loaderdiv) {
                    loaderdiv.remove();
                }

                // Allow user to click to dismiss if it failed
                cloakElement.style.cursor = "pointer";
                cloakElement.title = "Click to close";
                cloakElement.onclick = function (e) {
                    executeCloningLogic();
                    // Fade out effect
                    this.style.transition = "opacity 0.5s ease";
                    this.style.opacity = "0";
                    setTimeout(() => { this.remove(); }, 500);
                };
            }
        }
    } else {
        // --- NO CLONING NEEDED ---
        // Just remove the cloak immediately if it exists
        if (cloakElement) {
            cloakElement.remove();
        }
    }
}

// ==========================================
// 4. INITIALIZATION
// ==========================================
const runInitialization = () => {
    // Ensure default state is set
    if (localStorage.getItem('aboutBlankPopupState') === null) {
        localStorage.setItem('aboutBlankPopupState', 'true');
    }

    // --- Create Cloak Immediately (Before Delay) ---
    ensureCloakExists();

    const delayInMilliseconds = 400;
    console.log(`Cloning logic initiated...`);

    setTimeout(executeCloningLogic, delayInMilliseconds);
};

// Check if the HTML is already parsed
if (document.readyState === 'loading') {
    // If still loading, wait for the 'DOMContentLoaded' event
    document.addEventListener('DOMContentLoaded', runInitialization);
} else {
    // If the HTML is already parsed, run immediately
    runInitialization();
}
