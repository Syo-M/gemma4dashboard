// ============================================================================
// ⚙️ グローバル設定と定数
// ============================================================================

const WEATHER_LAT = 34.6626;
const WEATHER_LON = 135.1954;
const WEATHER_API_URL = `https://api.open-meteo.com/v1/forecast?latitude=${WEATHER_LAT}&longitude=${WEATHER_LON}&current=temperature_at_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTokyo&forecast_days=3`;
const WEATHER_STORAGE_KEY = "dashboard-weather-cache";

const WORK_TIME = 25;
const BREAK_TIME = 5;

const QUOTES = [
    { text: "行動することが、最も確実な学びである。", source: "匿名" },
    { text: "完璧を待つより、まず一歩を進めよう。", source: "日本のことわざより" },
    { text: "集中は才能ではなく、習慣でつくられる。", source: "作業メモ" },
    { text: "小さな前進でも、止まらないことが強さになる。", source: "オリジナル" },
    { text: "今日できることを、今日の自分に贈ろう。", source: "オリジナル" }
];

const MUSIC_FILES = [
    {
        title: "Chill Beats",
        artist: "Smooth Vibes",
        src: "dummy_path_1.mp3",
        cover: "https://via.placeholder.com/300x300?text=Track+1"
    },
    {
        title: "Rainy Day Jazz",
        artist: "Jazz Trio",
        src: "dummy_path_2.mp3",
        cover: "https://via.placeholder.com/300x300?text=Track+2"
    },
    {
        title: "Focus Flow",
        artist: "Deep Focus",
        src: "dummy_path_3.mp3",
        cover: "https://via.placeholder.com/300x300?text=Track+3"
    },
    {
        title: "Upbeat Funky",
        artist: "Groove Master",
        src: "dummy_path_4.mp3",
        cover: "https://via.placeholder.com/300x300?text=Track+4"
    }
];

// ============================================================================
// 1. 時計
// ============================================================================

const timeDisplay = document.getElementById("current-time");
const dateDisplay = document.getElementById("current-date");

function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    timeDisplay.textContent = `${hours}:${minutes}:${seconds}`;
    dateDisplay.textContent = now.toLocaleDateString("ja-JP", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

// ============================================================================
// 2. 天気予報
// ============================================================================

const weatherDisplay = document.getElementById("weather-display");

function getWeatherDescription(code) {
    if ([0].includes(code)) return "快晴";
    if ([1].includes(code)) return "晴れ";
    if ([2].includes(code)) return "一部くもり";
    if ([3].includes(code)) return "くもり";
    if ([45, 48].includes(code)) return "霧";
    if ([51, 53, 55, 56, 57].includes(code)) return "霧雨";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "雨";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "雪";
    if ([95, 96, 99].includes(code)) return "雷雨";
    return "天気情報あり";
}

function getWeatherIcon(code) {
    if ([0].includes(code)) return "☀️";
    if ([1].includes(code)) return "🌤️";
    if ([2].includes(code)) return "⛅";
    if ([3].includes(code)) return "☁️";
    if ([45, 48].includes(code)) return "🌫️";
    if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "🌨️";
    if ([95, 96, 99].includes(code)) return "⛈️";
    return "🌡️";
}

function formatForecastDate(dateString) {
    return new Date(dateString).toLocaleDateString("ja-JP", {
        month: "numeric",
        day: "numeric",
        weekday: "short"
    });
}

function saveWeatherCache(data) {
    localStorage.setItem(
        WEATHER_STORAGE_KEY,
        JSON.stringify({
            fetchedAt: new Date().toISOString(),
            data
        })
    );
}

function readWeatherCache() {
    try {
        const stored = localStorage.getItem(WEATHER_STORAGE_KEY);
        return stored ? JSON.parse(stored) : null;
    } catch (error) {
        console.error("天気キャッシュの読み込みに失敗しました:", error);
        return null;
    }
}

function renderWeather(data, fetchedAt, isCached = false) {
    const currentTemp = Math.round(data.current.temperature_at_2m);
    const currentCode = data.current.weather_code;
    const currentWind = Math.round(data.current.wind_speed_10m);
    const todayMax = Math.round(data.daily.temperature_2m_max[0]);
    const todayMin = Math.round(data.daily.temperature_2m_min[0]);
    const rainChance = Math.round(data.daily.precipitation_probability_max[0] ?? 0);
    const weatherDescription = getWeatherDescription(currentCode);
    const weatherIcon = getWeatherIcon(currentCode);
    const updatedLabel = new Date(fetchedAt).toLocaleTimeString("ja-JP", {
        hour: "2-digit",
        minute: "2-digit"
    });
    const forecastCards = data.daily.time
        .map((date, index) => {
            const code = data.daily.weather_code[index];
            return `
                <div class="rounded-lg bg-white/70 p-3 text-center shadow-sm">
                    <p class="text-xs font-semibold text-gray-500">${formatForecastDate(date)}</p>
                    <p class="mt-1 text-2xl">${getWeatherIcon(code)}</p>
                    <p class="mt-1 text-sm text-gray-600">${getWeatherDescription(code)}</p>
                    <p class="mt-2 text-sm">
                        <span class="font-semibold text-red-500">${Math.round(data.daily.temperature_2m_max[index])}°</span>
                        <span class="mx-1 text-gray-300">/</span>
                        <span class="font-semibold text-blue-500">${Math.round(data.daily.temperature_2m_min[index])}°</span>
                    </p>
                </div>
            `;
        })
        .join("");

    weatherDisplay.innerHTML = `
        <div class="space-y-4">
            <div class="flex flex-col items-center justify-center gap-2 sm:flex-row">
                <span class="text-5xl">${weatherIcon}</span>
                <div>
                    <div class="flex items-end justify-center gap-2 sm:justify-start">
                        <span class="text-3xl font-bold text-gray-800">${currentTemp}°C</span>
                        <span class="pb-1 text-lg font-medium text-gray-600">${weatherDescription}</span>
                    </div>
                    <p class="text-sm text-gray-500">
                        最高 ${todayMax}°C / 最低 ${todayMin}°C ・ 降水確率 ${rainChance}% ・ 風速 ${currentWind} km/h
                    </p>
                </div>
            </div>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                ${forecastCards}
            </div>
            <p class="text-xs text-gray-400">
                更新: ${updatedLabel}${isCached ? " ・ 保存済みデータを表示中" : ""}
            </p>
        </div>
    `;
}

async function fetchWeather() {
    weatherDisplay.innerHTML =
        '<p class="text-gray-500">天気情報を読み込んでいます... (API接続中)</p>';

    try {
        const response = await fetch(WEATHER_API_URL);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        saveWeatherCache(data);
        renderWeather(data, new Date().toISOString());
    } catch (error) {
        console.error("天気データの取得エラー:", error);
        const cachedWeather = readWeatherCache();

        if (cachedWeather?.data) {
            renderWeather(cachedWeather.data, cachedWeather.fetchedAt, true);
            return;
        }

        weatherDisplay.innerHTML = `
            <div class="rounded-lg border border-red-200 bg-red-50 p-4 text-center">
                <p class="font-semibold text-red-600">❌ 天気データの取得に失敗しました。</p>
                <p class="mt-1 text-sm text-red-500">
                    ${error.message}。ネットワーク接続や API 応答を確認してください。
                </p>
            </div>
        `;
    }
}

// ============================================================================
// 3. 今日の名言
// ============================================================================

const quoteDisplay = document.getElementById("quote-display");
const quoteSource = document.getElementById("quote-source");

function setDailyQuote() {
    const today = new Date();
    const seed = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    const numericSeed = Array.from(seed).reduce(
        (total, char) => total + char.charCodeAt(0),
        0
    );
    const quote = QUOTES[numericSeed % QUOTES.length];

    quoteDisplay.textContent = `「${quote.text}」`;
    quoteSource.textContent = `- ${quote.source}`;
}

// ============================================================================
// 4. Todoリスト
// ============================================================================

const todoInput = document.getElementById("todo-input");
const addTodoButton = document.getElementById("add-todo-button");
const todoList = document.getElementById("todo-list");

function readTodos() {
    try {
        const stored = localStorage.getItem("todos");
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error("Todoデータの読み込みに失敗しました:", error);
        return [];
    }
}

function writeTodos(todos) {
    localStorage.setItem("todos", JSON.stringify(todos));
}

function loadTodos() {
    const todos = readTodos();
    todoList.innerHTML = "";

    if (todos.length === 0) {
        todoList.innerHTML =
            '<li class="italic text-gray-400">まだタスクはありません。最初の1件を追加してみましょう。</li>';
        return;
    }

    todos.forEach((todo, index) => {
        const item = document.createElement("li");
        item.className =
            "flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3 shadow-sm";
        item.innerHTML = `
            <label class="flex flex-grow cursor-pointer items-center gap-3">
                <input
                    type="checkbox"
                    class="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    data-action="toggle"
                    data-index="${index}"
                    ${todo.completed ? "checked" : ""}
                />
                <span class="task-text flex-grow text-gray-800 ${todo.completed ? "todo-completed" : ""}">
                    ${todo.text}
                </span>
            </label>
            <button
                type="button"
                class="delete-btn ml-2 rounded-full bg-red-100 p-2 text-red-600 transition hover:bg-red-200"
                data-action="delete"
                data-index="${index}"
                title="削除"
            >
                🗑️
            </button>
        `;
        todoList.appendChild(item);
    });
}

function addTodo() {
    const text = todoInput.value.trim();
    if (!text) {
        alert("タスクの内容を入力してください。");
        return;
    }

    const todos = readTodos();
    todos.push({ text, completed: false });
    writeTodos(todos);
    todoInput.value = "";
    loadTodos();
}

todoList.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (!target) return;

    const index = Number(target.dataset.index);
    const todos = readTodos();

    if (target.dataset.action === "delete") {
        if (!window.confirm("このタスクを削除しますか？")) return;
        todos.splice(index, 1);
        writeTodos(todos);
        loadTodos();
    }
});

todoList.addEventListener("change", (event) => {
    const target = event.target.closest('[data-action="toggle"]');
    if (!target) return;

    const index = Number(target.dataset.index);
    const todos = readTodos();
    todos[index].completed = target.checked;
    writeTodos(todos);
    loadTodos();
});

addTodoButton.addEventListener("click", addTodo);
todoInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        addTodo();
    }
});

// ============================================================================
// 5. ポモドーロタイマー
// ============================================================================

const timerDisplay = document.getElementById("timer-display");
const timerModeDisplay = document.getElementById("timer-mode");
const startButton = document.getElementById("start-button");
const pauseButton = document.getElementById("pause-button");
const resetButton = document.getElementById("reset-button");

let timerInterval = null;
let currentTime = WORK_TIME * 60;
let isPaused = true;
let isWorking = true;

function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function setControlsState(isRunning) {
    startButton.disabled = isRunning;
    pauseButton.disabled = !isRunning;
}

function updateTimerMode() {
    if (isWorking) {
        timerModeDisplay.textContent = "🔴 作業モード";
        timerModeDisplay.className = "mt-2 text-xl text-red-500";
    } else {
        timerModeDisplay.textContent = "🟢 休憩モード";
        timerModeDisplay.className = "mt-2 text-xl text-green-500";
    }
}

function updateTimerDisplay() {
    timerDisplay.textContent = formatTime(currentTime);

    if (currentTime > 0) return;

    clearInterval(timerInterval);
    isPaused = true;
    isWorking = !isWorking;
    currentTime = (isWorking ? WORK_TIME : BREAK_TIME) * 60;
    updateTimerMode();
    timerDisplay.textContent = formatTime(currentTime);
    setControlsState(false);

    alert(
        isWorking
            ? "🎉 休憩時間が終わりました。作業モードを再開します。"
            : "✅ 作業時間が終わりました。休憩に入りましょう。"
    );

    startTimer();
}

function startTimer() {
    if (!isPaused) return;

    isPaused = false;
    setControlsState(true);
    clearInterval(timerInterval);

    timerInterval = window.setInterval(() => {
        currentTime -= 1;
        updateTimerDisplay();
    }, 1000);
}

function pauseTimer() {
    if (isPaused) return;

    isPaused = true;
    clearInterval(timerInterval);
    setControlsState(false);
}

function resetTimer(workMode = true) {
    clearInterval(timerInterval);
    isPaused = true;
    isWorking = workMode;
    currentTime = (isWorking ? WORK_TIME : BREAK_TIME) * 60;
    updateTimerMode();
    timerDisplay.textContent = formatTime(currentTime);
    setControlsState(false);
}

startButton.addEventListener("click", startTimer);
pauseButton.addEventListener("click", pauseTimer);
resetButton.addEventListener("click", () => resetTimer(true));

// ============================================================================
// 6. 音楽プレイヤー
// ============================================================================

const audio = new Audio();
const playlistContainer = document.getElementById("playlist-container");
const playPauseButton = document.getElementById("play-pause-button");
const prevButton = document.getElementById("prev-button");
const nextButton = document.getElementById("next-button");
const randomButton = document.getElementById("random-button");
const loopButton = document.getElementById("loop-button");
const shuffleButton = document.getElementById("shuffle-button");
const currentSongTitle = document.getElementById("current-song-title");
const currentArtist = document.getElementById("current-artist");
const albumArt = document.getElementById("album-art");
const visualizer = document.getElementById("visualizer");

let currentTrackIndex = 0;
let isPlaying = false;
let isShuffleEnabled = false;
let isLoopEnabled = false;

function updateModeButtonState() {
    loopButton.classList.toggle("mode-active", isLoopEnabled);
    shuffleButton.classList.toggle("mode-active", isShuffleEnabled);
}

function updateTrackInfo(track) {
    currentSongTitle.textContent = track.title;
    currentArtist.textContent = track.artist;
    albumArt.src = track.cover;
    albumArt.alt = `${track.title} cover`;
}

function updatePlayPauseButton() {
    playPauseButton.textContent = isPlaying ? "⏸️" : "▶️";
}

function updatePlaylistUI() {
    playlistContainer.querySelectorAll("[data-playlist-item]").forEach((item, index) => {
        item.classList.toggle("is-active", index === currentTrackIndex);
        const actionButton = item.querySelector(".play-btn");
        if (actionButton) {
            actionButton.textContent =
                index === currentTrackIndex && isPlaying ? "⏸️" : "▶️";
        }
    });
}

function setVisualizerRunning(shouldRun) {
    visualizer.classList.toggle("is-playing", shouldRun);
}

function buildVisualizer() {
    visualizer.innerHTML = "";
    for (let index = 0; index < 12; index += 1) {
        const bar = document.createElement("span");
        bar.className = "bar";
        bar.style.animationDuration = `${0.7 + index * 0.08}s`;
        visualizer.appendChild(bar);
    }
}

function renderPlaylist() {
    playlistContainer.innerHTML = "";

    MUSIC_FILES.forEach((track, index) => {
        const item = document.createElement("div");
        item.className =
            "playlist-item flex items-center justify-between rounded-md p-2 transition hover:bg-indigo-100";
        item.dataset.playlistItem = "true";
        item.dataset.index = String(index);
        item.innerHTML = `
            <button
                type="button"
                class="flex flex-grow items-center text-left"
                data-action="select-track"
                data-index="${index}"
            >
                <img src="${track.cover}" alt="${track.title} cover" class="mr-3 h-10 w-10 rounded" />
                <div class="min-w-0">
                    <p class="truncate font-medium text-gray-700">${track.title}</p>
                    <p class="truncate text-sm text-gray-500">${track.artist}</p>
                </div>
            </button>
            <button
                type="button"
                class="play-btn ml-3 text-xl text-indigo-500 transition hover:text-indigo-700"
                data-action="play-track"
                data-index="${index}"
                title="再生"
            >
                ▶️
            </button>
        `;
        playlistContainer.appendChild(item);
    });

    updatePlaylistUI();
}

function loadTrack(index) {
    currentTrackIndex = index;
    const track = MUSIC_FILES[currentTrackIndex];
    audio.src = track.src;
    audio.loop = isLoopEnabled;
    updateTrackInfo(track);
    updatePlaylistUI();
}

async function playTrack(index = currentTrackIndex) {
    if (index !== currentTrackIndex || !audio.src) {
        loadTrack(index);
    }

    try {
        await audio.play();
        isPlaying = true;
        updatePlayPauseButton();
        updatePlaylistUI();
        setVisualizerRunning(true);
    } catch (error) {
        isPlaying = false;
        updatePlayPauseButton();
        updatePlaylistUI();
        setVisualizerRunning(false);
        alert(
            "音楽を再生できませんでした。`MUSIC_FILES` の mp3 パスを実在するファイルに変更してください。"
        );
        console.error("音楽再生エラー:", error);
    }
}

function pauseTrack() {
    audio.pause();
    isPlaying = false;
    updatePlayPauseButton();
    updatePlaylistUI();
    setVisualizerRunning(false);
}

function togglePlayPause() {
    if (isPlaying) {
        pauseTrack();
        return;
    }

    playTrack(currentTrackIndex);
}

function getRandomTrackIndex(excludeIndex = currentTrackIndex) {
    if (MUSIC_FILES.length <= 1) return currentTrackIndex;

    let nextIndex = excludeIndex;
    while (nextIndex === excludeIndex) {
        nextIndex = Math.floor(Math.random() * MUSIC_FILES.length);
    }
    return nextIndex;
}

function playNextTrack() {
    const nextIndex = isShuffleEnabled
        ? getRandomTrackIndex()
        : (currentTrackIndex + 1) % MUSIC_FILES.length;
    playTrack(nextIndex);
}

function playPreviousTrack() {
    const previousIndex =
        (currentTrackIndex - 1 + MUSIC_FILES.length) % MUSIC_FILES.length;
    playTrack(previousIndex);
}

playlistContainer.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (!target) return;

    const index = Number(target.dataset.index);
    const action = target.dataset.action;

    if (action === "select-track") {
        if (currentTrackIndex === index && isPlaying) {
            pauseTrack();
            return;
        }
        playTrack(index);
    }

    if (action === "play-track") {
        if (currentTrackIndex === index && isPlaying) {
            pauseTrack();
            return;
        }
        playTrack(index);
    }
});

playPauseButton.addEventListener("click", togglePlayPause);
prevButton.addEventListener("click", playPreviousTrack);
nextButton.addEventListener("click", playNextTrack);

randomButton.addEventListener("click", () => {
    playTrack(getRandomTrackIndex());
});

loopButton.addEventListener("click", () => {
    isLoopEnabled = !isLoopEnabled;
    audio.loop = isLoopEnabled;
    updateModeButtonState();
});

shuffleButton.addEventListener("click", () => {
    isShuffleEnabled = !isShuffleEnabled;
    updateModeButtonState();
});

audio.addEventListener("ended", () => {
    if (isLoopEnabled) {
        playTrack(currentTrackIndex);
        return;
    }
    playNextTrack();
});

audio.addEventListener("pause", () => {
    if (!audio.ended) {
        isPlaying = false;
        updatePlayPauseButton();
        updatePlaylistUI();
        setVisualizerRunning(false);
    }
});

audio.addEventListener("play", () => {
    isPlaying = true;
    updatePlayPauseButton();
    updatePlaylistUI();
    setVisualizerRunning(true);
});

// ============================================================================
// 初期化
// ============================================================================

updateClock();
window.setInterval(updateClock, 1000);

fetchWeather();
window.setInterval(fetchWeather, 60 * 60 * 1000);

setDailyQuote();
loadTodos();
resetTimer(true);

buildVisualizer();
renderPlaylist();
loadTrack(0);
updateModeButtonState();
updatePlayPauseButton();
