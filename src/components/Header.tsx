import { useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";

// Компонент - функция, которая возвращает JSX (HTML-подобную разметку прямо внутри TypeScript)
export function Header(){
    const [isPinned, setIsPinned] = useState<boolean>(
        () => localStorage.getItem("alwaysOnTop") === "true"
      );

    useEffect(() => {
        localStorage.setItem("alwaysOnTop", String(isPinned));
        void getCurrentWindow()
            .setAlwaysOnTop(isPinned)
            .catch((err) => console.error("Failed to set always on top:", err));
    }, [isPinned]);

    const formattedDate = new Date().toLocaleDateString("en-Us", {
        weekday: "long",
        month: "short",
        day: "numeric",
    });
    return (
        <header className="header">
            <div className="header-top">
                <h1 className="header-title">TODO</h1>
                <button
                    type="button"
                    className={`pin-button ${isPinned ? "active" : ""}`}
                    onClick={() => setIsPinned((prev) => !prev)}
                    title={isPinned ? "Unpin window" : "Pin on top"}
                    aria-pressed={isPinned}
                >
                    {isPinned ? "Pinned" : "Pin"}
                </button>
            </div>
            <p className="header-date">{formattedDate}</p>
        </header>);
};