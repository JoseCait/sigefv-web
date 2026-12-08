const logo = './logo-hipermaxi.png'
export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3">
      <img src={logo} alt="Hipermaxi" className={`h-11 w-auto ${claro ? 'rounded-md bg-white p-1' : ''}`} />
      <span className="hidden leading-tight sm:block"><span className={`block font-display text-base font-extrabold tracking-tight ${claro ? 'text-white' : 'text-navy-900'}`}>SIGEFV</span><span className={`block text-[10px] uppercase tracking-widest ${claro ? 'text-white/70' : 'text-ink-500'}`}>Trazabilidad de lotes</span></span>
    </span>
  )
}
