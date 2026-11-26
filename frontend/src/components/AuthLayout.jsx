export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex bg-white">
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          <p className="text-sm font-medium text-slate-900 mb-6">NagaDormCheck</p>
          {children}
        </div>
      </div>
      <div
        className="hidden lg:block lg:w-1/2 bg-slate-200 bg-cover bg-center"
        style={{ backgroundImage: "url('/auth-photo.jpg')" }}
      />
    </div>
  )
}