export function Newsletter() {
  return (
    <section className="page-shell my-12 sm:my-24">
      <div className="relative overflow-hidden rounded-[3rem] orange-gradient p-12 text-white sm:p-20">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-64 w-64 rounded-full bg-black/10 blur-3xl" />
        
        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Stay ahead of the curve.
          </h2>
          <p className="mt-6 text-lg text-white/80">
            Join 10,000+ writers and typists. Get the best stories, typing tips, and productivity guides delivered straight to your inbox.
          </p>
          
          <form className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full rounded-full border-none bg-white/20 px-8 py-4 text-white placeholder:text-white/60 focus:ring-2 focus:ring-white outline-none backdrop-blur-md"
              required
            />
            <button
              type="submit"
              className="w-full shrink-0 rounded-full bg-white px-8 py-4 text-sm font-bold text-orange-600 transition-transform hover:scale-105 sm:w-auto"
            >
              Subscribe Now
            </button>
          </form>
          
          <p className="mt-6 text-sm text-white/60">
            No spam. Unsubscribe at any time.
          </p>
        </div>
      </div>
    </section>
  );
}
