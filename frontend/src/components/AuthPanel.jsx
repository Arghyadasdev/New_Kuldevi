export default function AuthPanel({ title, error, children }) {
  return (
    <div className="lg:grid lg:min-h-[640px] lg:grid-cols-2">
      <div className="mx-auto w-full max-w-[440px] px-4 py-12 lg:self-center">
        <h1 className="sign mb-7 text-4xl">{title}</h1>
        {error && (
          <p role="alert" className="mb-5 rounded-2xl bg-[#fdeaea] px-4 py-3 font-semibold text-[#a3111c]">{error}</p>
        )}
        {children}
      </div>
      <div className="relative m-4 hidden overflow-hidden rounded-2xl lg:block">
        <img src="/shop/counter-1600.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
      </div>
    </div>
  )
}
