import Link from "next/link";

export function FooterEmpresas() {
    const aniodelcaldo = new Date().getFullYear();
    return (
        <footer className="bg-[#006847] text-white border-t border-emerald-800">
            <div className="container mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-8">

                    {/* Logo + tagline — ocupa 2 columnas */}
                    <div className="md:col-span-2">
                        <Link
                            href="/unete"
                            className="inline-block bg-white text-[#006847] font-black px-4 py-2 text-xl tracking-tight select-none mb-4"
                        >
                            RestoCloud
                        </Link>
                        <span className="ml-3 text-xs font-bold uppercase tracking-widest text-amber-300 bg-white/10 px-2.5 py-1 rounded border border-white/20">
                            Para restaurantes
                        </span>
                        <p className="text-sm text-white/70 leading-relaxed max-w-xs mt-2">
                            La plataforma integral para restaurantes en México. Aumenta tus reservaciones y gestiona tus sucursales con facilidad.
                        </p>
                    </div>

                    {/* Empresa / B2B */}
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider mb-4 text-white/50">Restaurantes</h3>
                        <ul className="space-y-2 text-sm text-white/70">
                            <li><Link href="/unete" className="hover:text-white transition-colors">Beneficios</Link></li>
                            <li><Link href="/unete/registro" className="hover:text-white transition-colors font-semibold text-amber-300">Registrar mi negocio</Link></li>
                            <li><Link href="/unete/precios" className="hover:text-white transition-colors">Planes y precios</Link></li>
                            <li><Link href="/restaurante" className="hover:text-white transition-colors text-emerald-200">Log in Dashboard Socio</Link></li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider mb-4 text-white/50">Legal & Soporte</h3>
                        <ul className="space-y-2 text-sm text-white/70">
                            <li><a href="#" className="hover:text-white transition-colors">Privacidad B2B</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Términos de servicio</a></li>
                            <li><Link href="/" className="hover:text-white transition-colors">← Volver al Portal Comensales</Link></li>
                        </ul>
                    </div>

                    {/* Síguenos */}
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider mb-4 text-white/50">Redes</h3>
                        <div className="flex flex-col gap-2 text-sm text-white/70">
                            <a href="#" className="hover:text-white transition-colors">Facebook Empresas</a>
                            <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
                            <a href="#" className="hover:text-white transition-colors">Twitter / X</a>
                        </div>
                    </div>
                   
                </div>

                <div className="mt-12 border-t border-white/20 pt-8 flex flex-col sm:flex-row items-center justify-between text-sm text-white/50 gap-4">
                    <p>
                        &copy; {aniodelcaldo} RestoCloud para Restaurantes. Todos los derechos reservados.
                    </p>
                    <p className="text-xs text-white/40">
                        Conectando comensales con restaurantes en todo México
                    </p>
                </div>
            </div>
        </footer>
    );
}
