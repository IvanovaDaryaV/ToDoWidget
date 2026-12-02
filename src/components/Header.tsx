// Компонент - функция, которая возвращает JSX (HTML-подобную разметку прямо внутри TypeScript)
export function Header(){
    const formattedDate = new Date().toLocaleDateString("en-Us", {
        weekday: "long",
        month: "short",
        day: "numeric",
    });
    return (
        <header className="header">
            <h1 className="header-title">TODO</h1>
            <p className="header-date">{formattedDate}</p>
        </header>);
};