import { useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import pinIcon from "../assets/pin.png";

interface HeaderProps{
    completedCount: number;
    totalCount: number;
}

// Компонент - функция, которая возвращает JSX (HTML-подобную разметку прямо внутри TypeScript)
export function Header({ completedCount, totalCount } : HeaderProps){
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
                    <img
                        src={pinIcon}
                        alt={isPinned ? "Pinned" : "Pin"}
                        className="pin-icon"
                    />
                </button>
            </div>
            <div className="header-meta">
                <p className="header-date">{formattedDate}</p>
                <span className="header-counter">
                    {completedCount} / {totalCount}
                </span>
            </div>
        </header>);
};