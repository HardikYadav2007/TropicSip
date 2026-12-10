import { useEffect } from "react";
import "./Toast.css";

export default function Toast({
    message,
    title,
    image,
    actionLabel,
    onAction,
    type = "success",
    onClose,
    duration = 3000
}) {
    useEffect(() => {
        if (!message && !title) return;
        const timer = setTimeout(() => {
            onClose();
        }, duration);

        return () => clearTimeout(timer);
    }, [message, title, duration, onClose]);

    if (!message && !title) return null;

    return (
        <div className={`toast toast-${type}`} role="status" aria-live="polite">
            {image && (
                <img src={image} alt={title || "Product"} className="toast-thumb" />
            )}

            <div className="toast-content">
                {title && <span className="toast-title">{title}</span>}
                {message && <span className="toast-message">{message}</span>}
            </div>

            {actionLabel && onAction && (
                <button
                    type="button"
                    className="toast-action"
                    onClick={() => {
                        onAction();
                        onClose();
                    }}
                >
                    {actionLabel}
                </button>
            )}

            <button
                type="button"
                className="toast-close"
                onClick={onClose}
                aria-label="Close notification"
            >
                ×
            </button>
        </div>
    );
}