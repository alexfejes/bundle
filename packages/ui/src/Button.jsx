import './Button.css'

export function Button({ variant = 'primary', children, ...rest }) {
  return (
    <button type="button" className={`ui-button ui-button--${variant}`} {...rest}>
      {children}
    </button>
  )
}

export default Button
