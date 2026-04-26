export function Newsletter() {
  return (
    <section className="page-shell my-12 sm:my-24">
      <div className="relative overflow-hidden rounded-[2.5rem] sm:rounded-[3rem] orange-gradient p-8 py-12 sm:p-20 text-white">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-64 w-64 rounded-full bg-black/10 blur-3xl" />
        
        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Stay ahead of the curve.
          </h2>
          <p className="mt-4 text-base text-white/80 sm:mt-6 sm:text-lg">
            Join 10,000+ writers and typists. Get the best stories, typing tips, and productivity guides delivered straight to your inbox.
          </p>
          
          <form className="mt-8 flex flex-col items-center gap-3 sm:mt-10 sm:flex-row sm:gap-4">
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full rounded-full border-none bg-white/20 px-6 py-3.5 text-white placeholder:text-white/60 focus:ring-2 focus:ring-white outline-none backdrop-blur-md sm:px-8 sm:py-4"
              required
            />
            <button
              type="submit"
              className="w-full shrink-0 rounded-full bg-white px-8 py-3.5 text-sm font-bold text-orange-600 transition-transform hover:scale-105 sm:w-auto sm:py-4"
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
