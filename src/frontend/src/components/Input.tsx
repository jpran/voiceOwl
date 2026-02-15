import React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = (props: InputProps) => {
    return (
        <input
            {...props}
            style={{
                padding: "8px 12px",
                borderRadius: 6,
                border: "1px solid #ccc",
                marginRight: 8,
                ...props.style
            }}
        />
    );
};