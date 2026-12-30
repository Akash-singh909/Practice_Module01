const GlobalLoader = () => {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#030402] overflow-hidden"
    >
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(#5c6eea 1px, transparent 1px), linear-gradient(90deg, #5c6eea 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Background overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#030402] via-transparent to-[#030402] pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#030402] via-transparent to-[#030402] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center scale-90 md:scale-100">
        {/* CODEBUG title */}
        <div className="mb-12 relative">
          <h1 className="text-5xl md:text-7xl font-black font-['Outfit'] text-transparent bg-clip-text bg-gradient-to-r from-[#ce4df0] to-[#a9e93f] tracking-tighter">
            CODEBUG
          </h1>

          <div className="absolute inset-0 blur-2xl bg-[#ce4df0]/20 animate-pulse motion-reduce:animate-none" />
        </div>

        {/* Lightweight CSS spinner */}
        <div className="relative w-24 h-24 mb-16">
          <div className="absolute inset-0 border-4 border-[#1a1a2e] border-t-[#a9e93f] border-b-[#ce4df0] rounded-full animate-spin motion-reduce:animate-none" />

          <div className="absolute inset-2 border-2 border-r-[#5c6eea] border-b-[#a9e93f] rounded-full animate-[spin_2s_linear_infinite_reverse] motion-reduce:animate-none" />

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-white rounded-full" />
          </div>
        </div>

        {/* Loading indicator */}
        <div className="w-72 md:w-96 relative">
          <div className="text-xs font-mono text-[#5c6eea] mb-2 tracking-widest">
            LOADING...
          </div>

          <div className="h-1 w-full bg-[#1a1a2e] overflow-hidden ring-1 ring-[#5c6eea]/30">
            <div className="h-full w-1/3 bg-gradient-to-r from-[#ce4df0] via-[#5c6eea] to-[#a9e93f] animate-pulse motion-reduce:animate-none" />
          </div>

          <div className="flex justify-between mt-1 opacity-50">
            <div className="w-2 h-2 border-l border-b border-[#5c6eea]" />
            <div className="w-2 h-2 border-r border-b border-[#5c6eea]" />
          </div>

          <div className="absolute -bottom-8 left-0 right-0 flex justify-between text-[10px] text-[#5c6eea]/40 font-mono">
            <span>SYS.32.90</span>
            <span>SEC.MAIN</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalLoader;
