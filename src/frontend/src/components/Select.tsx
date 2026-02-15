type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export const Select = (props: SelectProps) => {
    return (
        <select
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