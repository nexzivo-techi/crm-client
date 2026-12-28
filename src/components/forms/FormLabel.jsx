export default function FormLabel({ children, required = false, className = '', ...props }) {
  return (
    <label className={className} {...props}>
      {children}
      {required && <span aria-hidden="true" className="ml-1 text-danger">*</span>}
    </label>
  );
}
