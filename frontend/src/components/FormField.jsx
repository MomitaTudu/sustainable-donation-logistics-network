/** One labelled input with its error message. `as` can be "input", "select" or "textarea". */
export default function FormField({ label, name, error, help, as: Tag = "input", children, ...props}) {
    return (
        <div className="field">
            <label htmlFor={name}>{label}</label>
            <Tag id={name} name={name} aria-invalid={Boolean(error)} {...props}>{children}</Tag>
            {help && <small>{help}</small>}
            {error && <span className="err" role="alert">{error}</span>}            
        </div>
    );
}
