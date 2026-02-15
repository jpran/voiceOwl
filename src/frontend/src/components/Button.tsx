import { ReactNode } from "react";

type ButtonProps = {
    children: ReactNode;
    onClick?: () => void;
    disabled?: boolean;
};

export default function Button({ children, onClick, disabled }: ButtonProps) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className="button"
            style={{
                marginRight: 10,
                borderRadius: 6,
                border: "1px solid #ccc",
                cursor: disabled ? "not-allowed" : "pointer",
                opacity: disabled ? 0.6 : 1
            }}
        >
            {children}
        </button>
    );
}